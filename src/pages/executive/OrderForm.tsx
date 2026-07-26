import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Search, ShoppingCart, Plus, Minus, 
  Trash2, AlertTriangle
} from 'lucide-react';
import { useSalesStore } from '../../store/store';
import { PRODUCTS_LIST } from '../../mock-data';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';

const PRODUCTS_CATALOG = PRODUCTS_LIST.map((prod, idx) => ({
  id: `prod-${idx}`,
  productName: prod.name,
  price: prod.price,
  category: idx % 3 === 0 ? 'Snacks' : idx % 3 === 1 ? 'Dairy' : 'Beverages'
}));

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export default function OrderForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { counters, submitExecutiveOrder } = useSalesStore();

  const counter = counters.find(c => c.id === id);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentTerms, setPaymentTerms] = useState('15 Days Credit');
  const [remarks, setRemarks] = useState('');

  if (!counter) return null;

  // Filtered products list
  const filteredProducts = PRODUCTS_CATALOG.filter(prod => 
    prod.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prod.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Cart actions
  const handleAddToCart = (product: typeof PRODUCTS_CATALOG[0]) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: product.id, name: product.productName, price: product.price, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: string, amount: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const nextQty = item.quantity + amount;
        return nextQty > 0 ? { ...item, quantity: nextQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleRemoveItem = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  // Pricing calculations
  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountAmount = Math.round(totalAmount * (discount / 100) * 100) / 100;
  const netAmount = totalAmount - discountAmount;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error('Your order cart is empty.');
      return;
    }

    // Convert cart items to store OrderItem type
    const orderItems = cart.map(item => ({
      id: item.id,
      productName: item.name,
      quantity: item.quantity,
      price: item.price
    }));

    submitExecutiveOrder(orderItems, discount, remarks, paymentTerms);
    toast.success('Order processed successfully!');
    navigate('/executive/route');
  };

  return (
    <form onSubmit={handleSubmitOrder} className="space-y-5 max-w-lg mx-auto text-left pb-16">
      
      {/* Return to profile sheet */}
      <Link to={`/executive/counters/${counter.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200">
        <ArrowLeft className="w-4 h-4" />
        <span>Cancel & Return</span>
      </Link>

      <div className="flex justify-between items-center shrink-0">
        <div className="space-y-0.5">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-zinc-50">{counter.name}</h3>
          <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">New Checkout Form</p>
        </div>
      </div>

      {/* Catalog search and select */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-4 space-y-4">
        <h4 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Product Catalog</h4>
        
        {/* Search Bar */}
        <div className="relative">
          <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search items by name/category..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 rounded-xl focus:outline-none text-slate-700 dark:text-zinc-200"
          />
        </div>

        {/* Products Scrollable list */}
        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {filteredProducts.map(prod => {
            const inCart = cart.find(item => item.id === prod.id);
            return (
              <div key={prod.id} className="flex justify-between items-center p-2.5 rounded-xl border border-slate-50 dark:border-zinc-850 hover:bg-slate-50/50 dark:hover:bg-zinc-850/30 text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">{prod.productName}</span>
                  <span className="block text-[10px] text-slate-400 dark:text-zinc-500">{prod.category} • {formatCurrency(prod.price)}</span>
                </div>

                {inCart ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(prod.id, -1)}
                      className="p-1 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-extrabold w-5 text-center text-slate-800 dark:text-zinc-200">{inCart.quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(prod.id, 1)}
                      className="p-1 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAddToCart(prod)}
                    className="flex items-center gap-1 py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold rounded-lg border border-indigo-100/50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Order Cart</h4>
          
          <div className="divide-y divide-slate-50 dark:divide-zinc-800">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center py-2 text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">{item.name}</span>
                  <span className="block text-[10px] text-slate-400 dark:text-zinc-500">
                    {item.quantity} x {formatCurrency(item.price)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-800 dark:text-zinc-150">{formatCurrency(item.price * item.quantity)}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="text-rose-500 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Discount Slider */}
          <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-zinc-800/80">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Representative Discount</span>
              <span className="text-indigo-600 dark:text-indigo-400">{discount}%</span>
            </div>
            <input 
              type="range" 
              min={0} 
              max={15} 
              value={discount} 
              onChange={e => setDiscount(Number(e.target.value))}
              className="w-full h-1 bg-slate-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Calculations */}
          <div className="bg-slate-50 dark:bg-zinc-850/50 rounded-xl p-3 space-y-2 text-xs text-left">
            <div className="flex justify-between text-slate-500 dark:text-zinc-400 font-semibold">
              <span>Cart Subtotal</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-zinc-400 font-semibold">
              <span>Discount Deduction</span>
              <span className="text-rose-500">-{formatCurrency(discountAmount)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-800 dark:text-zinc-100 pt-1.5 border-t border-slate-100 dark:border-zinc-800/50">
              <span>Net Payable Total</span>
              <span className="text-emerald-500">{formatCurrency(netAmount)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Shipping and comments */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl p-4 space-y-4">
        <h4 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Fulfillment Details</h4>
        
        <div className="text-xs">
          <div>
            <label className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold mb-1 uppercase tracking-wider">Payment Mode / Credit Terms</label>
            <select
              value={paymentTerms}
              onChange={e => setPaymentTerms(e.target.value)}
              className="w-full px-2.5 py-2 border border-slate-200 dark:border-zinc-800 bg-transparent rounded-lg focus:outline-none text-slate-700 dark:text-zinc-200 font-semibold"
            >
              <option value="15 Days Credit">15 Days Credit</option>
              <option value="30 Days Credit">30 Days Credit</option>
              <option value="Cash On Delivery">Cash On Delivery</option>
              <option value="Post Dated Cheque">Post Dated Cheque</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[10px] text-slate-400 dark:text-zinc-500 font-bold mb-1 uppercase tracking-wider">Auditor Notes / Remarks</label>
          <textarea
            rows={2}
            value={remarks}
            onChange={e => setRemarks(e.target.value)}
            placeholder="Add special delivery instructions, buyer remarks or shelf display notes here..."
            className="w-full p-3 text-xs border border-slate-200 dark:border-zinc-800 bg-transparent rounded-xl focus:outline-none text-slate-700 dark:text-zinc-200"
          />
        </div>
      </div>

      {/* Submission Footer */}
      <div className="space-y-3">
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all border border-indigo-500 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Submit Orders Check-Out</span>
        </button>

        <div className="text-center">
          <Link
            to={`/executive/no-order/${counter.id}`}
            className="inline-flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-600 font-semibold hover:underline"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Store did not order? Log Disruption</span>
          </Link>
        </div>
      </div>

    </form>
  );
}
