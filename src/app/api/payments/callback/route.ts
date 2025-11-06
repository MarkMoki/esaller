import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://demo.supabase.co'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    const callbackData = await request.json()
    console.log('M-Pesa Callback received:', JSON.stringify(callbackData, null, 2))

    const { Body } = callbackData

    if (!Body || !Body.stkCallback) {
      console.error('Invalid callback data structure')
      return NextResponse.json({ error: 'Invalid callback data' }, { status: 400 })
    }

    const { stkCallback } = Body
    const { CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = stkCallback

    // Find the payment record
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('*, orders(*)')
      .eq('transaction_id', CheckoutRequestID)
      .single()

    if (paymentError || !payment) {
      console.error('Payment record not found:', CheckoutRequestID)
      return NextResponse.json({ error: 'Payment record not found' }, { status: 404 })
    }

    // Update payment status
    let paymentStatus = 'failed'
    let orderStatus = 'pending_payment'

    if (ResultCode === 0) {
      // Payment successful
      paymentStatus = 'completed'
      orderStatus = 'paid'

      // Extract transaction details from callback metadata
      if (CallbackMetadata && CallbackMetadata.Item) {
        const metadata = CallbackMetadata.Item
        const transactionId = metadata.find((item: any) => item.Name === 'MpesaReceiptNumber')?.Value
        const phoneNumber = metadata.find((item: any) => item.Name === 'PhoneNumber')?.Value

        if (transactionId) {
          // Update payment with transaction details
          await supabase
            .from('payments')
            .update({
              transaction_id: transactionId,
              status: paymentStatus,
              updated_at: new Date().toISOString()
            })
            .eq('id', payment.id)
        }
      }
    } else {
      // Payment failed
      paymentStatus = 'failed'
      console.log('Payment failed:', ResultDesc)
    }

    // Update payment status
    const { error: updatePaymentError } = await supabase
      .from('payments')
      .update({
        status: paymentStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', payment.id)

    if (updatePaymentError) {
      console.error('Error updating payment:', updatePaymentError)
    }

    // Update order status
    const { error: updateOrderError } = await supabase
      .from('orders')
      .update({
        status: orderStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', payment.order_id)

    if (updateOrderError) {
      console.error('Error updating order:', updateOrderError)
    }

    // Log the callback for debugging
    console.log(`Payment ${CheckoutRequestID}: ${ResultCode === 0 ? 'SUCCESS' : 'FAILED'} - ${ResultDesc}`)

    return NextResponse.json({ message: 'Callback processed successfully' })

  } catch (error) {
    console.error('Error processing payment callback:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}