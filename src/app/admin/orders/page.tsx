'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

interface Order {
  id: string
  user_id: string
  total_amount: number
  status: string
  created_at: string
  shipping_address: {
    fullName: string
    phone: string
    address: string
    city: string
  }
  profiles: {
    full_name: string | null
    phone: string | null
  }
  order_items: Array<{
    quantity: number
    price: number
    products: {
      name: string
    }
  }>
}

export default function AdminOrdersPage() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [selectedStatus, setSelectedStatus] = useState('all')

  useEffect(() => {
    if (!loading && (!user || profile?.role !== 'admin')) {
      router.push('/')
      return
    }

    if (user && profile?.role === 'admin') {
      fetchOrders()
    }
  }, [user, profile, loading, router])

  const fetchOrders = async () => {
    try {
      let query = supabase
        .from('orders')
        .select(`
          *,
          profiles:user_id (
            full_name,
            phone
          ),
          order_items (
            quantity,
            price,
            products (
              name
            )
          )
        `)
        .order('created_at', { ascending: false })

      if (selectedStatus !== 'all') {
        query = query.eq('status', selectedStatus)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching orders:', error)
      } else {
        setOrders(data || [])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoadingOrders(false)
    }
  }

  useEffect(() => {
    if (user && profile?.role === 'admin') {
      fetchOrders()
    }
  }, [selectedStatus, user, profile])

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId)

      if (error) throw error

      fetchOrders()
    } catch (error) {
      console.error('Error updating order status:', error)
      alert('Failed to update order status. Please try again.')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending_payment':
        return 'bg-yellow-100 text-yellow-800'
      case 'paid':
        return 'bg-green-100 text-green-800'
      case 'shipped':
        return 'bg-blue-100 text-blue-800'
      case 'delivered':
        return 'bg-purple-100 text-purple-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatStatus = (status: string) => {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  if (loading || loadingOrders) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading orders...</p>
        </div>
      </div>
    )
  }

  if (!user || profile?.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
              <p className="mt-2 text-sm text-gray-600">
                View and manage all customer orders
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">All Orders</option>
                <option value="pending_payment">Pending Payment</option>
                <option value="paid">Paid</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {orders.length === 0 ? (
              <li className="px-6 py-8 text-center text-gray-500">
                No orders found.
              </li>
            ) : (
              orders.map((order) => (
                <li key={order.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            Order #{order.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {order.profiles?.full_name || 'Unknown Customer'}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex-1">
                          <div className="text-sm text-gray-600">
                            <p><strong>Items:</strong> {order.order_items.length}</p>
                            <p><strong>Total:</strong> KSh {order.total_amount.toLocaleString()}</p>
                            <p><strong>Shipping:</strong> {order.shipping_address.fullName}, {order.shipping_address.city}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {formatStatus(order.status)}
                          </span>

                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value="pending_payment">Pending Payment</option>
                            <option value="paid">Paid</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      <div className="mt-2">
                        <details className="text-sm">
                          <summary className="cursor-pointer text-indigo-600 hover:text-indigo-800">
                            View Order Details
                          </summary>
                          <div className="mt-2 pl-4 border-l-2 border-gray-200">
                            <h4 className="font-medium text-gray-900">Items:</h4>
                            <ul className="mt-1 space-y-1">
                              {order.order_items.map((item, index) => (
                                <li key={index} className="text-sm text-gray-600">
                                  {item.products.name} - Qty: {item.quantity} - KSh {item.price.toLocaleString()} each
                                </li>
                              ))}
                            </ul>
                            <div className="mt-2 pt-2 border-t border-gray-200">
                              <h4 className="font-medium text-gray-900">Shipping Address:</h4>
                              <p className="text-sm text-gray-600">
                                {order.shipping_address.fullName}<br />
                                {order.shipping_address.address}<br />
                                {order.shipping_address.city}<br />
                                Phone: {order.shipping_address.phone}
                              </p>
                            </div>
                          </div>
                        </details>
                      </div>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}