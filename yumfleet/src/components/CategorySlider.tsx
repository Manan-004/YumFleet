
'use client'
import {
  Apple, Baby, Box, ChevronLeft, ChevronRight,
  Coffee, Cookie, Flame, Heart, Home, Milk, Wheat,
  X, Minus, Plus, ShoppingCart
} from 'lucide-react'
import React, { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from "motion/react"
import Image from 'next/image'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from '@/redux/store'
import { addToCart, decreaseQuantity, increaseQuantity } from '@/redux/cartSlice'

interface IGrocery {
  _id: string
  name: string
  category: string
  price: string
  unit: string
  image: string
}

function CategorySlider() {
  const categories = [
    { id: 1,  name: "Fruits & Vegetables",    icon: Apple,  color: "bg-green-100"  },
    { id: 2,  name: "Dairy & Eggs",            icon: Milk,   color: "bg-yellow-100" },
    { id: 3,  name: "Rice, Atta & Grains",     icon: Wheat,  color: "bg-orange-100" },
    { id: 4,  name: "Snacks & Biscuits",       icon: Cookie, color: "bg-pink-100"   },
    { id: 5,  name: "Spices & Masalas",        icon: Flame,  color: "bg-red-100"    },
    { id: 6,  name: "Beverages & Drinks",      icon: Coffee, color: "bg-blue-100"   },
    { id: 7,  name: "Personal Care",           icon: Heart,  color: "bg-purple-100" },
    { id: 8,  name: "Household Essentials",    icon: Home,   color: "bg-lime-100"   },
    { id: 9,  name: "Instant & Packaged Food", icon: Box,    color: "bg-teal-100"   },
    { id: 10, name: "Baby & Pet Care",         icon: Baby,   color: "bg-rose-100"   },
  ]

  // ── Redux ─────────────────────────────────────────────────────────────────
  const dispatch     = useDispatch<AppDispatch>()
  const { cartData } = useSelector((state: RootState) => state.cart)

  // ── Local state ───────────────────────────────────────────────────────────
  const [showLeft,         setShowLeft]         = useState(false)
  const [showRight,        setShowRight]        = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [groceries,        setGroceries]        = useState<IGrocery[]>([])
  const [loading,          setLoading]          = useState(false)

  const scrollRef    = useRef<HTMLDivElement>(null)
  const isHoveredRef = useRef(false) // ref so interval never re-creates

  // ── Fetch groceries once ──────────────────────────────────────────────────
  useEffect(() => {
    const fetchGroceries = async () => {
      setLoading(true)
      try {
        const res  = await fetch('/api/admin/get-groceries')
        const data = await res.json()
        setGroceries(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Failed to fetch groceries:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchGroceries()
  }, [])

  // ── Scroll helpers ────────────────────────────────────────────────────────
  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return
    scrollRef.current.scrollBy({ left: direction === "left" ? -300 : 300, behavior: "smooth" })
  }

  const checkScroll = useCallback(() => {
    if (!scrollRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
    setShowLeft(scrollLeft > 0)
    setShowRight(scrollLeft + clientWidth <= scrollWidth - 5)
  }, [])

  // ── Auto-scroll — pauses while cursor is over the slider ─────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      if (isHoveredRef.current || !scrollRef.current) return
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
      if (scrollLeft + clientWidth >= scrollWidth - 5) {
        scrollRef.current.scrollTo({ left: 0, behavior: "smooth" })
      } else {
        scrollRef.current.scrollBy({ left: 300, behavior: "smooth" })
      }
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  // ── Scroll listener ───────────────────────────────────────────────────────
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.addEventListener("scroll", checkScroll)
    checkScroll()
    return () => el.removeEventListener("scroll", checkScroll)
  }, [checkScroll])

  const filteredGroceries = selectedCategory
    ? groceries.filter(g => g.category === selectedCategory)
    : []

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <motion.div
      className="w-[90%] md:w-[80%] mx-auto mt-10"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: false, amount: 0.3 }}
    >
      {/* ── Category slider ───────────────────────────────────────────────── */}
      <div className="relative">
        <h2 className="text-2xl md:text-3xl font-bold text-green-700 mb-6 text-center">
          🛒 Shop by Category
        </h2>

        {showLeft && (
          <button
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-green-100 rounded-full w-10 h-10 flex items-center justify-center transition-all"
            onClick={() => scroll("left")}
          >
            <ChevronLeft className="w-6 h-6 text-green-700" />
          </button>
        )}

        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto px-10 pb-4 scrollbar-hide scroll-smooth"
          onMouseEnter={() => { isHoveredRef.current = true  }}
          onMouseLeave={() => { isHoveredRef.current = false }}
        >
          {categories.map((cat) => {
            const Icon       = cat.icon
            const isSelected = selectedCategory === cat.name
            return (
              <motion.div
                key={cat.id}
                className={`
                  min-w-[150px] md:min-w-[180px] flex flex-col items-center justify-center
                  rounded-2xl ${cat.color} shadow-md hover:shadow-xl transition-all cursor-pointer
                  ${isSelected ? 'ring-2 ring-green-500 scale-105' : ''}
                `}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedCategory(isSelected ? null : cat.name)}
              >
                <div className="flex flex-col items-center justify-center p-5">
                  <Icon className="w-10 h-10 text-green-700 mb-3" />
                  <p className="text-center text-sm md:text-base font-semibold text-gray-700">
                    {cat.name}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>

        {showRight && (
          <button
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-green-100 rounded-full w-10 h-10 flex items-center justify-center transition-all"
            onClick={() => scroll("right")}
          >
            <ChevronRight className="w-6 h-6 text-green-700" />
          </button>
        )}
      </div>

      {/* ── Filtered product grid ─────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedCategory && (
          <motion.div
            className="mt-10"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4 }}
          >
            {/* Header row */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl md:text-2xl font-bold text-gray-800">
                {selectedCategory}
              </h3>
              <button
                onClick={() => setSelectedCategory(null)}
                className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-full transition-all"
              >
                <X className="w-4 h-4" /> Clear
              </button>
            </div>

            {/* Loading spinner */}
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600" />
              </div>

            /* Empty state */
            ) : filteredGroceries.length === 0 ? (
              <p className="text-center text-gray-400 py-16 text-lg">
                No items found in{" "}
                <span className="font-semibold text-gray-600">{selectedCategory}</span>.
              </p>

            /* Product grid */
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredGroceries.map((item, i) => {
                  // Check if this item is already in the Redux cart
                  const cartItem = cartData.find(c => c._id.toString() === item._id)

                  return (
                    <motion.div
                      key={item._id}
                      className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col"
                      initial={{ opacity: 0, y: 50, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.4, delay: i * 0.04 }}
                    >
                      {/* Product image */}
                      <div className="relative w-full aspect-[4/3] bg-gray-50 overflow-hidden group">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 25vw"
                            className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">🛒</div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />
                      </div>

                      {/* Info */}
                      <div className="p-4 flex flex-col flex-1">
                        <p className="text-xs text-gray-500 font-medium mb-1">{item.category}</p>
                        <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 leading-tight">
                          {item.name}
                        </h3>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                            {item.unit}
                          </span>
                          <span className="text-green-700 font-bold text-lg">₹{item.price}</span>
                        </div>

                        {/* ── Cart UI — pixel-perfect match to GroceryItemCard ── */}
                        {!cartItem ? (
                          <motion.button
                            className="mt-4 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-full py-2 text-sm font-medium transition-all"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => dispatch(addToCart({ ...item, quantity: 1 }))}
                          >
                            <ShoppingCart size={16} /> Add to Cart
                          </motion.button>
                        ) : (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                            className="mt-4 flex items-center justify-center bg-green-50 border border-green-200 rounded-full py-2 px-4 gap-4"
                          >
                            <button
                              className="w-7 h-7 flex items-center justify-center rounded-full bg-green-100 hover:bg-green-200 transition-all"
                              onClick={() => dispatch(decreaseQuantity(item._id))}
                            >
                              <Minus size={16} className="text-green-700" />
                            </button>
                            <span className="text-sm font-semibold text-gray-800">
                              {cartItem.quantity}
                            </span>
                            <button
                              className="w-7 h-7 flex items-center justify-center rounded-full bg-green-100 hover:bg-green-200 transition-all"
                              onClick={() => dispatch(increaseQuantity(item._id))}
                            >
                              <Plus size={16} className="text-green-700" />
                            </button>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default CategorySlider