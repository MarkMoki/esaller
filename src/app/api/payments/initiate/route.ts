import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://demo.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Daraja API credentials
const DARAJA_CONSUMER_KEY = process.env.DARAJA_CONSUMER_KEY!
const DARAJA_CONSUMER_SECRET = process.env.DARAJA_CONSUMER_SECRET!
const DARAJA_SHORTCODE = process.env.DARAJA_SHORTCODE!
const DARAJA_PASSKEY = process.env.DARAJA_PASSKEY!
const DARAJA_CALLBACK_URL = process.env.DARAJA_CALLBACK_URL!

// Get Daraja access token
async function getDarajaAccessToken() {
  const auth = Buffer.from(`${DARAJA_CONSUMER_KEY}:${DARAJA_CONSUMER_SECRET}`).toString('base64')

  const response = await fetch('https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
    method: 'GET',
    headers: {
      'Authorization': `Basic ${auth}`,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to get Daraja access token')
  }

  const data = await response.json()
  return data.access_token
}

// Generate timestamp and password for STK Push
function generateTimestamp() {
  const now = new Date()
  const year = now.getFullYear()
  const month = (now.getMonth() + 1).toString().padStart(2, '0')
  const day = now.getDate().toString().padStart(2, '0')
  const hour = now.getHours().toString().padStart(2, '0')
  const minute = now.getMinutes().toString().padStart(2, '0')
  const second = now.getSeconds().toString().padStart(2, '0')

  return `${year}${month}${day}${hour}${minute}${second}`
}

function generatePassword(shortcode: string, passkey: string, timestamp: string) {
  const password = `${shortcode}${passkey}${timestamp}`
  return Buffer.from(password).toString('base64')
}

export async function POST(request: NextRequest) {
  try {
    const { orderId, phoneNumber, amount } = await request.json()

    // Get the current user from the session cookie
    const cookieStore = await cookies()
    const accessToken = cookieStore.get('sb-access-token')?.value

    if (!accessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Validate order belongs to user and is pending payment
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .eq('status', 'pending_payment')
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found or already paid' }, { status: 404 })
    }

    // Get Daraja access token
    const darajaToken = await getDarajaAccessToken()

    // Generate timestamp and password
    const timestamp = generateTimestamp()
    const password = generatePassword(DARAJA_SHORTCODE, DARAJA_PASSKEY, timestamp)

    // Format phone number (ensure it starts with 254)
    let formattedPhone = phoneNumber.replace(/\s+/g, '')
    if (formattedPhone.startsWith('+')) {
      formattedPhone = formattedPhone.substring(1)
    }
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '254' + formattedPhone.substring(1)
    }
    if (!formattedPhone.startsWith('254')) {
      formattedPhone = '254' + formattedPhone
    }

    // Initiate STK Push
    const stkPushResponse = await fetch('https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${darajaToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        BusinessShortCode: DARAJA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(amount), // Ensure integer amount
        PartyA: formattedPhone,
        PartyB: DARAJA_SHORTCODE,
        PhoneNumber: formattedPhone,
        CallBackURL: DARAJA_CALLBACK_URL,
        AccountReference: `Order-${orderId.slice(0, 8)}`,
        TransactionDesc: 'Payment for order',
      }),
    })

    if (!stkPushResponse.ok) {
      const errorData = await stkPushResponse.json()
      console.error('STK Push failed:', errorData)
      return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 })
    }

    const stkPushData = await stkPushResponse.json()

    // Create payment record
    const { error: paymentError } = await supabase
      .from('payments')
      .insert([
        {
          order_id: orderId,
          transaction_id: stkPushData.CheckoutRequestID,
          amount: amount,
          status: 'pending',
          payment_method: 'mpesa'
        }
      ])

    if (paymentError) {
      console.error('Error creating payment record:', paymentError)
      // Don't fail the request if payment record creation fails
    }

    return NextResponse.json({
      message: 'Payment initiated successfully. Check your phone for the M-Pesa prompt.',
      checkoutRequestId: stkPushData.CheckoutRequestID
    })

  } catch (error) {
    console.error('Error in payment initiation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}