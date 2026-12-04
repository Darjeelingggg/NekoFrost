"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  DollarSign,
  ShoppingBag,
  Clock,
  TrendingUp,
  Download,
  Phone,
  AlertCircle,
  Edit2,
  Lock,
  Plus,
  Trash2,
  RotateCw,
  Database,
  Eye,
  X,
  CalendarDays,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { OrderStatus, Product } from "@/types";
import { isSupabaseConfigured } from "@/lib/supabase";
import ToastNotification from "@/components/ToastNotification";

export default function AdminPage() {
  const {
    orders,
    updateOrderStatus,
    deleteOrder,
    clearOrders,
    products,
    toggleProductAvailability,
    updateProduct,
    addProduct,
    refreshOrders,
    getProductStock,
    getProductOrderedQty,
    hasStockLimit,
    financeEntries,
    addFinanceEntry,
    deleteFinanceEntry,
  } = useApp();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewingProof, setViewingProof] = useState<{
    orderId: string;
    customerName: string;
    url: string;
  } | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dayFilter, setDayFilter] = useState<"all" | "Kamis" | "Senin" | "Selasa" | "Market Day">("all");
  const [activeTab, setActiveTab] = useState<"orders" | "products" | "finance">("orders");

  // Finance ledger state
  const [finType, setFinType] = useState<"income" | "expense">("expense");
  const [finTitle, setFinTitle] = useState("");
  const [finAmount, setFinAmount] = useState("");
  const [finDay, setFinDay] = useState(() =>
    new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  );
  const [finNotes, setFinNotes] = useState("");
  const [finFilter, setFinFilter] = useState<"all" | "income" | "expense">("all");

  // New product modal state
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdCategory, setNewProdCategory] = useState<"paket" | "boneless" | "beverages" | "snacks">("boneless");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdImage, setNewProdImage] = useState("");

  // Edit product modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("5");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === "admin123" || pinInput === "1234" || pinInput === "kwu2026") {
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const mondayOverrideIds = ["CHK-3150", "CHK-4451", "CHK-2001", "CHK-7932"];
  const getOrderDay = (order: { id: string; pickupDay?: "Senin" | "Selasa" | "Kamis" | "Market Day" }): "Senin" | "Selasa" | "Kamis" | "Market Day" => {
    if (order.pickupDay) return order.pickupDay;
    if (mondayOverrideIds.includes(order.id)) return "Senin";
    return "Kamis";
  };

  type AdminDisplayOrder = Omit<(typeof orders)[number], "pickupDay"> & {
    pickupDay?: "Senin" | "Selasa" | "Kamis" | "Market Day";
    isOffline?: boolean;
    movedToGopay?: boolean;
    refundAmount?: number;
    refundNote?: string;
    originalTotalPrice?: number;
  };

  const offlineThursdayOrders: AdminDisplayOrder[] = [
    {
      id: "OFFLINE-KAMIS-1",
      customerName: "Pembeli Offline 1 (Langsung di Tempat)",
      customerPhone: "-",
      orderType: "pickup",
      pickupDay: "Kamis",
      deliveryLocation: "Pembelian Offline (Tidak Lewat Website)",
      notes: "Penjualan offline hari Kamis: Boneless Chichick Rp 20.000",
      items: [
        {
          productId: "chk-offline",
          productName: "Boneless Chichick (Offline)",
          price: 20000,
          quantity: 1,
        },
      ],
      totalPrice: 20000,
      paymentMethod: "cash",
      status: "completed",
      createdAt: "2026-11-26T13:14:00+07:00",
      isOffline: true,
      movedToGopay: true,
    },
    {
      id: "OFFLINE-KAMIS-2",
      customerName: "Pembeli Offline 2 (Langsung di Tempat)",
      customerPhone: "-",
      orderType: "pickup",
      pickupDay: "Kamis",
      deliveryLocation: "Pembelian Offline (Tidak Lewat Website)",
      notes: "Penjualan offline hari Kamis: 2x Risol Coklat Rp 10.000",
      items: [
        {
          productId: "rsl-coklat-keju",
          productName: "Risol Coklat Keju (Offline)",
          price: 5000,
          quantity: 2,
        },
      ],
      totalPrice: 10000,
      paymentMethod: "cash",
      status: "completed",
      createdAt: "2026-11-26T13:13:00+07:00",
      isOffline: true,
      movedToGopay: true,
    },
  ];

  // Sisipkan 2 pesanan offline Kamis tepat setelah #CHK-2001 & terapkan penyesuaian refund/koreksi
  const gopayMovedIds = ["OFFLINE-KAMIS-1", "OFFLINE-KAMIS-2", "CHK-5951", "CHK-5661"];
  const combinedOrders: AdminDisplayOrder[] = orders.map((o) => {
    const movedToGopay = gopayMovedIds.includes(o.id);
    if (o.id === "CHK-8675") {
      const refundAmount = 7000;
      return {
        ...o,
        movedToGopay,
        originalTotalPrice: o.totalPrice,
        totalPrice: Math.max(0, o.totalPrice - refundAmount),
        refundAmount,
        refundNote: "Refund Rp 7.000 di bagian Boneless Chichick",
      };
    }
    if (o.id === "CHK-6223") {
      return {
        ...o,
        movedToGopay,
        originalTotalPrice: o.totalPrice !== 12000 ? o.totalPrice : undefined,
        totalPrice: 12000,
        items: [
          {
            productId: "rsl-strawberry-keju",
            productName: "Risol Strawberry Keju (Koreksi: 2x)",
            price: 6000,
            quantity: 2,
          },
        ],
        refundNote: "Koreksi nominal dari Rp 6.000 menjadi Rp 12.000",
      };
    }
    return { ...o, movedToGopay };
  });

  const manualTuesdayLilyOrder: AdminDisplayOrder = {
    id: "CHK-6821",
    customerName: "lily",
    customerPhone: "-",
    orderType: "pickup",
    pickupDay: "Selasa",
    deliveryLocation: "Ambil Sendiri di Lobby",
    items: [
      {
        productId: "chk-ori",
        productName: "Boneless Chichick Original",
        price: 13000,
        quantity: 1,
      },
    ],
    totalPrice: 13000,
    paymentMethod: "qris",
    status: "completed",
    createdAt: "2026-12-01T12:00:00+07:00",
  };

  const manualMarketDayOrders: AdminDisplayOrder[] = [
    {
      id: "CHK-7103",
      customerName: "nandika",
      customerPhone: "-",
      orderType: "pickup",
      pickupDay: "Market Day",
      deliveryLocation: "Ambil Sendiri di Booth NekoFrost",
      items: [
        {
          productId: "yuzu-ori",
          productName: "Yuzu",
          price: 9000,
          quantity: 1,
        },
      ],
      totalPrice: 9000,
      paymentMethod: "qris",
      status: "completed",
      createdAt: "2026-12-04T12:03:00+07:00",
    },
    {
      id: "CHK-7102",
      customerName: "nandika",
      customerPhone: "-",
      orderType: "pickup",
      pickupDay: "Market Day",
      deliveryLocation: "Ambil Sendiri di Booth NekoFrost",
      items: [
        {
          productId: "rsl-strawberry-keju",
          productName: "Risol Strawberry Keju",
          price: 6000,
          quantity: 2,
        },
      ],
      totalPrice: 12000,
      paymentMethod: "qris",
      status: "completed",
      createdAt: "2026-12-04T12:02:00+07:00",
    },
    {
      id: "CHK-7101",
      customerName: "reza",
      customerPhone: "-",
      orderType: "pickup",
      pickupDay: "Market Day",
      deliveryLocation: "Ambil Sendiri di Booth NekoFrost",
      items: [
        {
          productId: "rsl-coklat-keju",
          productName: "Risol Coklat Keju",
          price: 5000,
          quantity: 1,
        },
        {
          productId: "rsl-strawberry-keju",
          productName: "Risol Strawberry Keju",
          price: 6000,
          quantity: 2,
        },
      ],
      totalPrice: 17000,
      paymentMethod: "qris",
      status: "completed",
      createdAt: "2026-12-04T12:01:00+07:00",
    },
  ];

  const chk2001Idx = combinedOrders.findIndex((o) => o.id === "CHK-2001");
  if (chk2001Idx !== -1) {
    combinedOrders.splice(chk2001Idx + 1, 0, ...offlineThursdayOrders);
  } else {
    combinedOrders.push(...offlineThursdayOrders);
  }
  combinedOrders.unshift(...manualMarketDayOrders, manualTuesdayLilyOrder);

  const grossFilteredRevenue = combinedOrders
    .filter(
      (o) =>
        o.status !== "cancelled" &&
        (dayFilter === "all" || getOrderDay(o) === dayFilter)
    )
    .reduce((sum, o) => sum + o.totalPrice, 0);

  // Potong Rp 105.000 pembayaran Ayam Ojak dari penghasilan hari Kamis (dan total semua hari)
  const ojakChickenDeduction = dayFilter === "all" || dayFilter === "Kamis" ? 105000 : 0;
  const totalRevenue = Math.max(0, grossFilteredRevenue - ojakChickenDeduction);

  const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "cooking");

  const formattedRevenue = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(totalRevenue);

  const filteredOrders = combinedOrders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const matchDay = dayFilter === "all" || getOrderDay(o) === dayFilter;
    return matchStatus && matchDay;
  });

  const handleExportCSV = () => {
    const headers = [
      "ID Pesanan",
      "Waktu",
      "Nama Pelanggan",
      "No WhatsApp",
      "Tipe Pengambilan",
      "Lokasi",
      "Menu Pesanan",
      "Total Belanja (Rp)",
      "Metode Pembayaran",
      "Status",
    ];

    const rows = orders.map((o) => {
      const itemsList = o.items.map((i) => `${i.productName} (${i.quantity}x)`).join(" | ");
      return [
        `"${o.id}"`,
        `"${new Date(o.createdAt).toLocaleString("id-ID")}"`,
        `"${o.customerName}"`,
        `"${o.customerPhone}"`,
        `"${o.orderType}"`,
        `"${o.deliveryLocation || "-"}"`,
        `"${itemsList}"`,
        o.totalPrice,
        `"${o.paymentMethod}"`,
        `"${o.status}"`,
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `laporan_penjualan_kwu_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;

    const newProduct: Product = {
      id: `custom-${Date.now()}`,
      name: newProdName,
      category: newProdCategory,
      subCategory: "Menu Baru",
      price: parseInt(newProdPrice, 10) || 15000,
      description: newProdDesc || "Menu olahan spesial dari tim NekoFrost.",
      ingredients: "Bahan segar berkualitas pilihan.",
      portion: "1 Porsi",
      calories: "350 kcal",
      likes: 120,
      available: true,
      image: newProdImage || "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80",
    };

    addProduct(newProduct);
    setIsAddProductOpen(false);
    setNewProdName("");
    setNewProdPrice("");
    setNewProdDesc("");
    setNewProdImage("");
  };

  const handleSaveEditProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    updateProduct({
      ...editingProduct,
      price: parseInt(editPrice, 10) || editingProduct.price,
      stock: parseInt(editStock, 10) || (editingProduct.stock ?? 5),
    });
    setEditingProduct(null);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F1EDE1] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 sm:p-8 border border-[#E2DDD0] shadow-xl text-center">
          <div className="w-14 h-14 rounded-full bg-[#2B5EA9] text-white flex items-center justify-center mx-auto mb-4 shadow-md">
            <Lock className="w-6 h-6 text-[#EBA9B5]" />
          </div>

          <h1 className="text-xl font-serif font-bold text-[#1E447C]">
            Portal Khusus Admin
          </h1>
          <p className="text-xs text-[#7C8B9E] mt-1 mb-6">
            Eits, mau ngapain hayoo? Area terlarang nih, cuma tim NekoFrost yang boleh masuk!
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                placeholder="Masukkan PIN Rahasia..."
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full text-center px-4 py-3 rounded-2xl border border-[#D0D9E6] text-sm text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9] tracking-widest font-mono bg-[#F8FAFC]"
                autoFocus
              />
              {pinError && (
                <div className="mt-2.5 p-2 rounded-xl bg-rose-50 border border-rose-200">
                  <p className="text-xs text-rose-600 font-bold flex items-center justify-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Cieee mau ngintip ya? Salah PIN-nya wkwk!</span>
                  </p>
                  <p className="text-[10px] text-rose-500 mt-0.5">
                    Bukan admin mah minggir dulu bos, jajan Chichick dulu sana gih!
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#2B5EA9] text-white font-bold text-sm hover:bg-[#1E447C] transition-all shadow-md"
            >
              Masuk Dashboard
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E2DDD0]">
            <Link
              href="/"
              className="text-xs font-semibold text-[#7C8B9E] hover:text-[#2B5EA9] flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Halaman Pembeli</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1EDE1] text-[#1E2D44]">
      {/* Admin Navbar (Sea Breeze #2B5EA9) */}
      <header className="sticky top-0 z-30 bg-[#2B5EA9] text-white px-4 sm:px-8 py-3.5 shadow-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-1.5 rounded-full hover:bg-[#1E447C] transition-colors"
              title="Kembali ke Web Pembeli"
            >
              <ArrowLeft className="w-5 h-5 text-[#EBA9B5]" />
            </Link>

            <div className="relative w-8 h-8 flex-shrink-0">
              <Image
                src="/images/logo.png"
                alt="NekoFrost Logo"
                fill
                sizes="32px"
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-serif font-bold leading-tight">
                Dashboard Admin SISFOR
              </h1>
              <p className="text-[11px] text-[#D8E6F8]">
                Sistem Informasi & Rekap Penjualan KWU
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Supabase Cloud Sync Status Badge */}
            <div className="hidden md:flex items-center">
              {isSupabaseConfigured ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Cloud: Supabase Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/30">
                  Mode: Local
                </span>
              )}
            </div>

            {/* Manual Refresh Button */}
            <button
              onClick={async () => {
                setIsRefreshing(true);
                await refreshOrders();
                setTimeout(() => setIsRefreshing(false), 500);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#1E447C] text-[#D8E6F8] hover:text-white transition-all border border-[#3E6FB2]"
              title="Refresh Data Pesanan"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-[#EBA9B5]" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            {orders.length > 0 && (
              <button
                onClick={() => {
                  if (confirm("Kosongkan semua data riwayat pesanan (reset ke 0)?")) {
                    clearOrders();
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 transition-all border border-rose-400/30"
                title="Hapus / Reset semua riwayat pesanan"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-300" />
                <span className="hidden sm:inline">Reset Pesanan</span>
              </button>
            )}

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#EBA9B5] text-[#1E447C] hover:bg-[#f2bcc5] transition-all shadow-sm"
              title="Download Data untuk Laporan Excel"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Excel/CSV</span>
              <span className="sm:hidden">CSV</span>
            </button>

            <button
              onClick={() => setIsAuthenticated(false)}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#1E447C] text-[#D8E6F8] hover:text-white"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* KPI Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl border border-[#E2DDD0] shadow-sm">
            <div className="flex items-center justify-between text-[#7C8B9E] mb-2">
              <span className="text-xs font-semibold">Total Pendapatan</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-base sm:text-xl font-bold text-[#1E447C]">
              {formattedRevenue}
            </span>
            <span className="text-[10px] text-emerald-600 block mt-1 font-semibold">
              {dayFilter === "all" ? "Semua Hari (Online + Offline)" : `Khusus Hari ${dayFilter}`}
            </span>
            {ojakChickenDeduction > 0 && (
              <span className="text-[10px] text-rose-600 block mt-0.5 font-semibold">
                Omzet Rp {grossFilteredRevenue.toLocaleString("id-ID")} - Ayam Ojak Rp 105.000
              </span>
            )}
            <div className="flex items-center gap-1 flex-wrap mt-2.5 pt-2 border-t border-[#EFEBE1]">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "Kamis", label: "Kamis" },
                  { id: "Senin", label: "Senin" },
                  { id: "Selasa", label: "Selasa" },
                  { id: "Market Day", label: "Market Day" },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDayFilter(d.id)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${dayFilter === d.id
                      ? "bg-[#2B5EA9] text-white"
                      : "bg-[#F8FAFC] text-[#67778E] border border-[#E2DDD0] hover:bg-[#EAF2FD]"
                    }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E2DDD0] shadow-sm">
            <div className="flex items-center justify-between text-[#7C8B9E] mb-2">
              <span className="text-xs font-semibold">Total Pesanan</span>
              <ShoppingBag className="w-4 h-4 text-[#2B5EA9]" />
            </div>
            <span className="text-base sm:text-xl font-bold text-[#1E447C]">
              {orders.length}
            </span>
            <span className="text-[10px] text-[#2B5EA9] block mt-1 font-semibold">
              Transaksi Tercatat
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E2DDD0] shadow-sm">
            <div className="flex items-center justify-between text-[#7C8B9E] mb-2">
              <span className="text-xs font-semibold">Perlu Diproses</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-base sm:text-xl font-bold text-[#1E447C]">
              {pendingOrders.length}
            </span>
            <span className="text-[10px] text-amber-600 block mt-1 font-semibold">
              Pesanan Menunggu/Masak
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E2DDD0] shadow-sm">
            <div className="flex items-center justify-between text-[#7C8B9E] mb-2">
              <span className="text-xs font-semibold">Total Menu</span>
              <TrendingUp className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-base sm:text-xl font-bold text-[#1E447C]">
              {products.length} Menu
            </span>
            <span className="text-[10px] text-purple-600 block mt-1 font-semibold">
              {products.filter((p) => p.available).length} Menu Tersedia
            </span>
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex items-center gap-2 border-b border-[#DCD6C7] pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${activeTab === "orders"
              ? "bg-[#2B5EA9] text-white shadow-sm"
              : "text-[#67778E] hover:bg-white/60"
              }`}
          >
            Manajemen Pesanan ({orders.length})
          </button>

          <button
            onClick={() => setActiveTab("products")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${activeTab === "products"
              ? "bg-[#2B5EA9] text-white shadow-sm"
              : "text-[#67778E] hover:bg-white/60"
              }`}
          >
            Katalog Produk & Stok ({products.length})
          </button>

          <button
            onClick={() => setActiveTab("finance")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${activeTab === "finance"
              ? "bg-[#2B5EA9] text-white shadow-sm"
              : "text-[#67778E] hover:bg-white/60"
              }`}
          >
            Pencatatan Keuangan ({financeEntries.length})
          </button>
        </div>

        {/* TAB 1: ORDERS MANAGEMENT */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                {[
                  { id: "all", label: "Semua" },
                  { id: "pending", label: "Menunggu" },
                  { id: "cooking", label: "Sedang Dimasak" },
                  { id: "ready", label: "Siap Diambil/Antar" },
                  { id: "completed", label: "Selesai" },
                  { id: "cancelled", label: "Dibatalkan" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${statusFilter === tab.id
                      ? "bg-[#2B5EA9] text-white font-bold"
                      : "bg-white text-[#67778E] border border-[#E2DDD0] hover:bg-[#F8FAFC]"
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Filter Hari */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <span className="text-[11px] font-bold text-[#7C8B9E] flex items-center gap-1 whitespace-nowrap">
                  <CalendarDays className="w-3.5 h-3.5 text-[#2B5EA9]" />
                  <span>Filter Hari:</span>
                </span>
                {(
                  [
                    { id: "all", label: "Semua Hari", activeClass: "bg-[#1E447C] text-white border-[#1E447C]" },
                    { id: "Kamis", label: "Hari Kamis", activeClass: "bg-orange-500 text-white border-orange-500" },
                    { id: "Senin", label: "Hari Senin", activeClass: "bg-sky-600 text-white border-sky-600" },
                    { id: "Selasa", label: "Hari Selasa", activeClass: "bg-fuchsia-600 text-white border-fuchsia-600" },
                    { id: "Market Day", label: "✨ Market Day", activeClass: "bg-emerald-600 text-white border-emerald-600" },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDayFilter(d.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap border transition-colors ${dayFilter === d.id
                        ? d.activeClass
                        : "bg-white text-[#67778E] border-[#E2DDD0] hover:bg-[#F8FAFC]"
                      }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E2DDD0] text-[#7C8B9E]">
                <ShoppingBag className="w-12 h-12 text-[#A6B8D0] mx-auto mb-2 opacity-50" />
                <p className="font-bold text-[#1E447C]">Tidak ada pesanan pada filter ini</p>
                <p className="text-xs mt-1">Pesanan baru yang dibuat oleh pembeli akan muncul otomatis di sini.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const statusColors: Record<OrderStatus, { bg: string; text: string; label: string }> = {
                    pending: { bg: "bg-amber-100", text: "text-amber-800", label: "Menunggu Konfirmasi" },
                    cooking: { bg: "bg-blue-100", text: "text-blue-800", label: "Sedang Dimasak" },
                    ready: { bg: "bg-purple-100", text: "text-purple-800", label: "Siap Diambil / Antar" },
                    completed: { bg: "bg-emerald-100", text: "text-emerald-800", label: "Selesai" },
                    cancelled: { bg: "bg-rose-100", text: "text-rose-800", label: "Dibatalkan" },
                  };

                  const currentBadge = statusColors[order.status];
                  const effectivePickupDay = getOrderDay(order);
                  const dayBadge =
                    effectivePickupDay === "Senin"
                      ? { bg: "bg-sky-100 border-sky-300", text: "text-sky-800", label: "Hari Senin" }
                      : effectivePickupDay === "Selasa"
                        ? { bg: "bg-fuchsia-100 border-fuchsia-300", text: "text-fuchsia-800", label: "Hari Selasa" }
                        : effectivePickupDay === "Market Day"
                          ? { bg: "bg-emerald-100 border-emerald-300", text: "text-emerald-800", label: "✨ Market Day" }
                          : { bg: "bg-orange-100 border-orange-300", text: "text-orange-800", label: "Hari Kamis" };
                  const cleanPhone = order.customerPhone.replace(/[^0-9]/g, "");
                  const waNumber = cleanPhone.startsWith("0")
                    ? "62" + cleanPhone.slice(1)
                    : cleanPhone;

                  return (
                    <div
                      key={order.id}
                      className={`rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${order.isOffline
                          ? "bg-gradient-to-r from-amber-50 to-[#FAF6E8] border-2 border-dashed border-amber-400"
                          : "bg-white border border-[#E2DDD0]"
                        }`}
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-sm font-mono font-bold ${order.isOffline ? "text-amber-800" : "text-[#2B5EA9]"}`}>
                            #{order.id}
                          </span>
                          {order.isOffline && (
                            <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-500 text-white shadow-xs">
                              OFFLINE • NON-WEB
                            </span>
                          )}
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${currentBadge.bg} ${currentBadge.text}`}>
                            {currentBadge.label}
                          </span>
                          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${dayBadge.bg} ${dayBadge.text}`}>
                            <CalendarDays className="w-3 h-3" />
                            <span>{dayBadge.label}</span>
                          </span>
                          <span className="text-xs text-[#7C8B9E]">
                            {new Date(order.createdAt).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })} WIB
                          </span>
                        </div>

                        <div className="text-xs text-[#445366] flex flex-wrap gap-x-4 gap-y-1">
                          <span>
                            <b>Pemesan:</b> {order.customerName}
                          </span>
                          <span>
                            <b>Pengambilan:</b>{" "}
                            {order.orderType === "delivery"
                              ? `Antar ke ${order.deliveryLocation}`
                              : order.deliveryLocation ||
                                (effectivePickupDay === "Market Day"
                                  ? "Ambil Sendiri di Booth NekoFrost"
                                  : "Ambil Sendiri di Lobby")}
                          </span>
                          <span>
                            <b>Pembayaran:</b> {order.paymentMethod.toUpperCase()}
                            {order.movedToGopay && (
                              <span className="ml-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
                                Masuk GoPay
                              </span>
                            )}
                          </span>
                          {order.paymentProofUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setViewingProof({
                                  orderId: order.id,
                                  customerName: order.customerName,
                                  url: order.paymentProofUrl!,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-colors text-[11px] font-bold border border-emerald-300 shadow-xs active:scale-95"
                              title="Klik untuk melihat foto bukti transfer asli"
                            >
                              <Eye className="w-3 h-3 text-emerald-700" />
                              <span>Lihat Bukti Bayar</span>
                            </button>
                          )}
                        </div>

                        <div className="bg-[#FAF8F2] p-2.5 rounded-xl border border-[#E8E3D8] text-xs space-y-1">
                          {order.items.map((i, idx) => {
                            const isRefundedBoneless =
                              Boolean(order.refundAmount) &&
                              i.productName.toLowerCase().includes("boneless");
                            return (
                              <div key={idx} className="flex justify-between text-[#445366] gap-2">
                                <span>
                                  {i.quantity}x {i.productName}
                                  {isRefundedBoneless && (
                                    <span className="ml-1.5 inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200">
                                      Refund -Rp {order.refundAmount!.toLocaleString("id-ID")}
                                    </span>
                                  )}
                                </span>
                                <span className="font-bold text-[#1E447C] whitespace-nowrap">
                                  Rp {(i.price * i.quantity).toLocaleString("id-ID")}
                                </span>
                              </div>
                            );
                          })}
                          {order.refundNote && (
                            <div
                              className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border mt-1 ${
                                order.refundAmount
                                  ? "text-rose-700 bg-rose-50 border-rose-200"
                                  : "text-amber-800 bg-amber-50 border-amber-200"
                              }`}
                            >
                              {order.refundAmount ? "Note Refund: " : "Catatan Koreksi: "}
                              {order.refundNote} (Total jadi Rp {order.totalPrice.toLocaleString("id-ID")})
                            </div>
                          )}
                          {order.notes && (
                            <p className="text-[11px] text-[#2B5EA9] italic pt-1 border-t border-[#E8E3D8]">
                              Catatan: &ldquo;{order.notes}&rdquo;
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-2.5 flex-shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#EFEBE1]">
                        <div className="text-left md:text-right">
                          <span className="text-[11px] text-[#7C8B9E] block font-medium">Total Transaksi</span>
                          {order.originalTotalPrice !== undefined && (
                            <span className="text-xs text-[#8C9BAE] line-through block">
                              Rp {order.originalTotalPrice.toLocaleString("id-ID")}
                            </span>
                          )}
                          <span className="text-base font-bold text-[#1E447C]">
                            Rp {order.totalPrice.toLocaleString("id-ID")}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {order.isOffline ? (
                            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300">
                              Penjualan Offline • Lunas
                            </span>
                          ) : (
                            <>
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  updateOrderStatus(order.id, e.target.value as OrderStatus)
                                }
                                className="text-xs font-bold px-3 py-1.5 rounded-xl border border-[#CBD7E8] bg-[#F4F8FC] text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                              >
                                <option value="pending">Menunggu Konfirmasi</option>
                                <option value="cooking">Sedang Dimasak</option>
                                <option value="ready">Siap Diambil/Antar</option>
                                <option value="completed">Selesai (Lunas)</option>
                                <option value="cancelled">Dibatalkan</option>
                              </select>

                              <a
                                href={`https://wa.me/${waNumber}?text=Halo%20kak%20${encodeURIComponent(order.customerName)},%20kami%20dari%20NekoFrost%20ingin%20mengonfirmasi%20pesanan%20%23${order.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
                                title="Chat WhatsApp Pembeli"
                              >
                                <Phone className="w-4 h-4" />
                              </a>

                              <button
                                onClick={() => {
                                  if (confirm(`Hapus pesanan #${order.id} dari ${order.customerName}?`)) {
                                    deleteOrder(order.id);
                                  }
                                }}
                                className="p-1.5 rounded-xl bg-neutral-100 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Hapus Pesanan"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRODUCTS & STOCK MANAGEMENT */}
        {activeTab === "products" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#67778E]">
                Atur stok ketersediaan menu dan harga langsung dari sini.
              </p>
              <button
                onClick={() => setIsAddProductOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#2B5EA9] text-white hover:bg-[#1E447C] transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4 text-[#EBA9B5]" />
                <span>Tambah Menu Baru</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white rounded-2xl p-4 border border-[#E2DDD0] shadow-sm flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-[#1E447C]">{prod.name}</h4>
                      <span className="text-[11px] text-[#7C8B9E] capitalize block">
                        {prod.category} • {prod.subCategory}
                      </span>
                      <span className="text-xs font-bold text-[#2B5EA9] mt-1 block">
                        Rp {prod.price.toLocaleString("id-ID")}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setEditingProduct(prod);
                        setEditPrice(prod.price.toString());
                        setEditStock((prod.stock ?? 5).toString());
                      }}
                      className="p-1.5 rounded-lg text-[#7C8B9E] hover:text-[#2B5EA9] hover:bg-[#F4F8FC]"
                      title="Edit Menu & Stok"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {(() => {
                    const isLimited = hasStockLimit(prod.id);
                    const remaining = getProductStock(prod.id);
                    const ordered = getProductOrderedQty(prod.id);
                    const base = prod.stock ?? 5;

                    return (
                      <div className="mt-2.5 p-2 rounded-xl bg-[#F8FAFC] border border-[#E2DDD0]/80 text-xs flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-[#7C8B9E] block uppercase font-bold">Stok Realtime</span>
                          {isLimited ? (
                            <span className={`font-black ${remaining === 0 ? "text-rose-600" : remaining <= 2 ? "text-amber-600" : "text-emerald-700"}`}>
                              Sisa {remaining} / {base}
                            </span>
                          ) : (
                            <span className="font-black text-emerald-700">
                              Tanpa Batas Kuota (Ready)
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-[#7C8B9E] block uppercase font-bold">Terjual</span>
                          <span className="font-bold text-[#1E447C]">{ordered} porsi</span>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="mt-3 pt-3 border-t border-[#EFEBE1] flex items-center justify-between">
                    <span className="text-xs text-[#67778E] font-medium">Status Menu:</span>
                    <button
                      onClick={() => toggleProductAvailability(prod.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${prod.available
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                        }`}
                    >
                      {prod.available ? "Tersedia" : "Habis"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: FINANCE LEDGER (PEMASUKAN & PENGELUARAN) */}
        {activeTab === "finance" && (() => {
          const totalNoteIncome = financeEntries
            .filter((e) => e.type === "income")
            .reduce((s, e) => s + e.amount, 0);
          const isTalanganEntry = (e: (typeof financeEntries)[number]) =>
            e.type === "expense" && Boolean(e.notes?.toLowerCase().includes("talangan"));
          const totalExpense = financeEntries
            .filter((e) => e.type === "expense")
            .reduce((s, e) => s + e.amount, 0);
          const totalTalanganExpense = financeEntries
            .filter(isTalanganEntry)
            .reduce((s, e) => s + e.amount, 0);
          const totalKasExpense = totalExpense - totalTalanganExpense;
          const activeOrders = combinedOrders.filter((o) => o.status !== "cancelled");
          const allTimeOrderRevenue = activeOrders.reduce((s, o) => s + o.totalPrice, 0);
          const isInGopay = (o: AdminDisplayOrder) =>
            o.paymentMethod === "qris" || o.paymentMethod === "transfer" || Boolean(o.movedToGopay);
          const gopayGrossRevenue = activeOrders
            .filter(isInGopay)
            .reduce((s, o) => s + o.totalPrice, 0);
          const cashRemainingRevenue = activeOrders
            .filter((o) => !isInGopay(o))
            .reduce((s, o) => s + o.totalPrice, 0);
          const kasBeforeTalangan = allTimeOrderRevenue + totalNoteIncome - totalKasExpense;
          const netBalance = allTimeOrderRevenue + totalNoteIncome - totalExpense;

          const filteredFinance = financeEntries.filter((e) =>
            finFilter === "all" ? true : e.type === finFilter
          );

          const handleAddFinance = (e: React.FormEvent) => {
            e.preventDefault();
            const parsedAmount = Number(finAmount);
            if (!finTitle.trim() || !parsedAmount || parsedAmount <= 0) {
              alert("Mohon isi keterangan dan nominal yang valid.");
              return;
            }
            addFinanceEntry({
              type: finType,
              title: finTitle.trim(),
              amount: parsedAmount,
              dayLabel: finDay.trim() || "Umum",
              notes: finNotes.trim() || undefined,
            });
            setFinTitle("");
            setFinAmount("");
            setFinNotes("");
          };

          return (
            <div className="space-y-5">
              {/* Summary Cards */}
              <div className="space-y-3">
                {/* Baris 1: Rincian Pemasukan */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white p-4 rounded-2xl border border-[#E2DDD0] shadow-sm">
                    <span className="text-[11px] font-bold text-[#7C8B9E] uppercase block">
                      Uang Kas Awal (PT-PT / Catatan)
                    </span>
                    <span className="text-lg font-black text-[#2B5EA9] mt-1 block">
                      Rp {totalNoteIncome.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[10px] text-[#67778E] block mt-0.5">
                      {financeEntries.filter((e) => e.type === "income").length} catatan pemasukan modal
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-[#E2DDD0] shadow-sm">
                    <span className="text-[11px] font-bold text-[#7C8B9E] uppercase block">
                      Pemasukan dari Penjualan (Omzet Kotor)
                    </span>
                    <span className="text-lg font-black text-emerald-600 mt-1 block">
                      Rp {allTimeOrderRevenue.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[10px] text-[#67778E] block mt-0.5">
                      Sisa setelah bayar Ayam Ojak (Rp 105.000): <b className="text-[#1E447C]">Rp {Math.max(0, allTimeOrderRevenue - 105000).toLocaleString("id-ID")}</b>
                    </span>
                  </div>

                  <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 shadow-sm">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                      Total Pemasukan (Kas Awal + Penjualan)
                    </span>
                    <span className="text-lg font-black text-emerald-700 mt-1 block">
                      Rp {(allTimeOrderRevenue + totalNoteIncome).toLocaleString("id-ID")}
                    </span>
                    <span className="text-[10px] text-emerald-700/80 block mt-0.5 font-medium">
                      Rp {totalNoteIncome.toLocaleString("id-ID")} + Rp {allTimeOrderRevenue.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                {/* Baris 2: Pengeluaran & Saldo Akhir */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-2xl border border-[#E2DDD0] shadow-sm">
                    <span className="text-[11px] font-bold text-[#7C8B9E] uppercase block">
                      Total Pengeluaran (Kas + Talangan Pribadi)
                    </span>
                    <span className="text-lg font-black text-rose-600 mt-1 block">
                      Rp {totalExpense.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[10px] text-[#67778E] block mt-0.5">
                      Dari Kas: Rp {totalKasExpense.toLocaleString("id-ID")} • Talangan Pribadi: <b className="text-amber-700">Rp {totalTalanganExpense.toLocaleString("id-ID")}</b>
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-[#E2DDD0] shadow-sm">
                    <span className="text-[11px] font-bold text-[#7C8B9E] uppercase block">
                      Saldo Bersih (Setelah Ganti Talangan)
                    </span>
                    <span className={`text-lg font-black mt-1 block ${netBalance >= 0 ? "text-[#1E447C]" : "text-rose-600"}`}>
                      Rp {netBalance.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[10px] text-[#2B5EA9] block mt-0.5 font-semibold">
                      Kas sebelum ganti talangan: Rp {kasBeforeTalangan.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                {/* Baris 3: Rekap Metode Pembayaran (GoPay vs Sisa Cash Tunai) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[#F4F8FC] p-3.5 rounded-2xl border border-[#D0D9E6] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-[#2B5EA9] uppercase block">
                        Masuk GoPay (QRIS + Cash Disetor)
                      </span>
                      <span className="text-[10px] text-[#67778E] block">
                        Kamis: Rp{" "}
                        {activeOrders
                          .filter((o) => getOrderDay(o) === "Kamis" && isInGopay(o))
                          .reduce((s, o) => s + o.totalPrice, 0)
                          .toLocaleString("id-ID")}{" "}
                        • Senin: Rp{" "}
                        {activeOrders
                          .filter((o) => getOrderDay(o) === "Senin" && isInGopay(o))
                          .reduce((s, o) => s + o.totalPrice, 0)
                          .toLocaleString("id-ID")}{" "}
                        • Selasa: Rp{" "}
                        {activeOrders
                          .filter((o) => getOrderDay(o) === "Selasa" && isInGopay(o))
                          .reduce((s, o) => s + o.totalPrice, 0)
                          .toLocaleString("id-ID")}{" "}
                        • Market Day: Rp{" "}
                        {activeOrders
                          .filter((o) => getOrderDay(o) === "Market Day" && isInGopay(o))
                          .reduce((s, o) => s + o.totalPrice, 0)
                          .toLocaleString("id-ID")}
                      </span>
                      <span className="text-[10px] text-[#2B5EA9] font-semibold block mt-0.5">
                        Setelah bayar Ayam Ojak (Rp 105.000): Rp {Math.max(0, gopayGrossRevenue - 105000).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <span className="text-base font-black text-[#1E447C] whitespace-nowrap">
                      Rp {gopayGrossRevenue.toLocaleString("id-ID")}
                    </span>
                  </div>

                  <div className="bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#E2DDD0] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-[#67778E] uppercase block">
                        Sisa CASH Tunai (Belum Masuk GoPay)
                      </span>
                      <span className="text-[10px] text-[#67778E]">
                        Kamis: Rp{" "}
                        {activeOrders
                          .filter((o) => getOrderDay(o) === "Kamis" && !isInGopay(o))
                          .reduce((s, o) => s + o.totalPrice, 0)
                          .toLocaleString("id-ID")}{" "}
                        • Senin: Rp{" "}
                        {activeOrders
                          .filter((o) => getOrderDay(o) === "Senin" && !isInGopay(o))
                          .reduce((s, o) => s + o.totalPrice, 0)
                          .toLocaleString("id-ID")}{" "}
                        • Selasa: Rp{" "}
                        {activeOrders
                          .filter((o) => getOrderDay(o) === "Selasa" && !isInGopay(o))
                          .reduce((s, o) => s + o.totalPrice, 0)
                          .toLocaleString("id-ID")}
                      </span>
                    </div>
                    <span className="text-base font-black text-[#1E447C] whitespace-nowrap">
                      Rp {cashRemainingRevenue.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Add Entry Form */}
              <form
                onSubmit={handleAddFinance}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E2DDD0] shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#1E447C]">
                    Tambah Catatan Pemasukan / Pengeluaran
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFinType("expense")}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${finType === "expense"
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-[#F8FAFC] text-[#67778E] border-[#D0D9E6]"
                        }`}
                    >
                      - Pengeluaran
                    </button>
                    <button
                      type="button"
                      onClick={() => setFinType("income")}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${finType === "income"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-[#F8FAFC] text-[#67778E] border-[#D0D9E6]"
                        }`}
                    >
                      + Pemasukan
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="Keterangan (mis: Beli ayam / Modal)"
                    value={finTitle}
                    onChange={(e) => setFinTitle(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs text-[#1E447C] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="Nominal (Rp)"
                    value={finAmount}
                    onChange={(e) => setFinAmount(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs font-bold text-[#1E447C] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                  <input
                    type="text"
                    placeholder="Hari, Tanggal (mis: Selasa, 1 Des 2026)"
                    value={finDay}
                    onChange={(e) => setFinDay(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs text-[#1E447C] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    placeholder="Catatan tambahan (opsional)"
                    value={finNotes}
                    onChange={(e) => setFinNotes(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs text-[#1E447C] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[#2B5EA9] text-white hover:bg-[#1E447C] transition-colors shadow-sm"
                  >
                    Simpan Catatan
                  </button>
                </div>
              </form>

              {/* Filter Pills */}
              <div className="flex items-center gap-2">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "income", label: "Pemasukan" },
                    { id: "expense", label: "Pengeluaran" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFinFilter(f.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${finFilter === f.id
                        ? "bg-[#2B5EA9] text-white border-[#2B5EA9]"
                        : "bg-white text-[#67778E] border-[#E2DDD0]"
                      }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Entries List Grouped by Day/Date Header */}
              {filteredFinance.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-[#E2DDD0] text-[#7C8B9E]">
                  <p className="font-bold text-[#1E447C] text-sm">Belum ada catatan keuangan</p>
                  <p className="text-xs mt-1">Tambahkan pemasukan atau pengeluaran menggunakan form di atas.</p>
                </div>
              ) : (() => {
                // Kelompokkan catatan berdasarkan dayLabel sesuai urutan kemunculan
                const groupedDays: { dayLabel: string; entries: typeof filteredFinance }[] = [];
                for (const entry of filteredFinance) {
                  const lastGroup = groupedDays.find((g) => g.dayLabel === entry.dayLabel);
                  if (lastGroup) {
                    lastGroup.entries.push(entry);
                  } else {
                    groupedDays.push({ dayLabel: entry.dayLabel, entries: [entry] });
                  }
                }

                return (
                  <div className="space-y-5">
                    {groupedDays.map((group) => {
                      const dayIncome = group.entries
                        .filter((e) => e.type === "income")
                        .reduce((s, e) => s + e.amount, 0);
                      const dayExpense = group.entries
                        .filter((e) => e.type === "expense")
                        .reduce((s, e) => s + e.amount, 0);

                      return (
                        <div key={group.dayLabel} className="space-y-2">
                          {/* Header Hari & Tanggal */}
                          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#EAF2FD] border border-[#CBDDF7]">
                            <div className="flex items-center gap-2">
                              <CalendarDays className="w-4 h-4 text-[#2B5EA9]" />
                              <span className="text-xs sm:text-sm font-black text-[#1E447C]">
                                {group.dayLabel}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] font-bold">
                              {dayIncome > 0 && (
                                <span className="text-emerald-700">
                                  +Rp {dayIncome.toLocaleString("id-ID")}
                                </span>
                              )}
                              {dayIncome > 0 && dayExpense > 0 && (
                                <span className="text-[#8C9BAE]">•</span>
                              )}
                              {dayExpense > 0 && (
                                <span className="text-rose-600">
                                  -Rp {dayExpense.toLocaleString("id-ID")}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Daftar Item pada Hari Tersebut */}
                          <div className="space-y-2">
                            {group.entries.map((entry) => (
                              <div
                                key={entry.id}
                                className="bg-white rounded-2xl p-3.5 sm:p-4 border border-[#E2DDD0] shadow-xs flex items-center justify-between gap-3"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span
                                      className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${entry.type === "income"
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : "bg-rose-50 text-rose-700 border-rose-200"
                                        }`}
                                    >
                                      {entry.type === "income" ? "PEMASUKAN" : "PENGELUARAN"}
                                    </span>
                                    {isTalanganEntry(entry) && (
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                                        Talangan (Uang Pribadi)
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm font-bold text-[#1E447C] mt-1">{entry.title}</p>
                                  {entry.notes && (
                                    <p className="text-[11px] text-[#67778E] italic mt-0.5">{entry.notes}</p>
                                  )}
                                </div>

                                <div className="flex items-center gap-3 flex-shrink-0">
                                  <span
                                    className={`text-sm font-black whitespace-nowrap ${entry.type === "income" ? "text-emerald-700" : "text-rose-600"
                                      }`}
                                  >
                                    {entry.type === "income" ? "+" : "-"}Rp {entry.amount.toLocaleString("id-ID")}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (confirm(`Hapus catatan "${entry.title}"?`)) {
                                        deleteFinanceEntry(entry.id);
                                      }
                                    }}
                                    className="p-1.5 rounded-xl bg-neutral-100 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                    title="Hapus Catatan"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          );
        })()}

        {/* Modal: Tambah Menu Baru */}
        {isAddProductOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="w-full max-w-md bg-white rounded-3xl p-6 border border-[#E2DDD0] shadow-2xl">
              <h3 className="text-lg font-serif font-bold text-[#1E447C] mb-4">
                Tambah Menu Baru
              </h3>
              <form onSubmit={handleCreateProduct} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#67778E] mb-1">
                    Nama Menu *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Paket Combo Mantap"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#67778E] mb-1">
                      Kategori *
                    </label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                    >
                      <option value="paket">Paket Bundling</option>
                      <option value="boneless">Boneless Chicken</option>
                      <option value="beverages">Minuman Yuzu</option>
                      <option value="snacks">Kentang Goreng</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#67778E] mb-1">
                      Harga (Rp) *
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="Contoh: 18000"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#67778E] mb-1">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Deskripsi rasa atau porsi..."
                    value={newProdDesc}
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#67778E] mb-1">
                    URL Gambar (Opsional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newProdImage}
                    onChange={(e) => setNewProdImage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D0D9E6] text-xs text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2DDD0]">
                  <button
                    type="button"
                    onClick={() => setIsAddProductOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[#7C8B9E] hover:bg-neutral-100"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[#2B5EA9] text-white hover:bg-[#1E447C]"
                  >
                    Simpan Menu
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Menu & Stok Produk */}
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="w-full max-w-sm bg-white rounded-3xl p-6 border border-[#E2DDD0] shadow-2xl">
              <h3 className="text-base font-serif font-bold text-[#1E447C] mb-2">
                Edit Menu: {editingProduct.name}
              </h3>
              <form onSubmit={handleSaveEditProduct} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#67778E] mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D9E6] text-sm font-bold text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#67778E] mb-1">
                    Batas Kuota / Stok Awal (Porsi)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editStock}
                    onChange={(e) => setEditStock(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0D9E6] text-sm font-bold text-[#1E447C] focus:outline-none focus:ring-2 focus:ring-[#2B5EA9]"
                  />
                  <span className="text-[10px] text-[#7C8B9E] block mt-1">
                    Default 5 porsi. Sisa stok akan otomatis berkurang tiap ada yang order.
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[#7C8B9E]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[#2B5EA9] text-white hover:bg-[#1E447C]"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Proof of Payment Viewer Modal */}
        {viewingProof && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
            <div className="relative w-full max-w-lg bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#E2DDD0] space-y-4 max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-[#EFEBE1] flex-shrink-0">
                <div>
                  <h3 className="text-base font-bold text-[#1E447C]">
                    Bukti Pembayaran #{viewingProof.orderId}
                  </h3>
                  <p className="text-xs text-[#7C8B9E]">
                    Pemesan: <b>{viewingProof.customerName}</b>
                  </p>
                </div>
                <button
                  onClick={() => setViewingProof(null)}
                  className="p-1.5 rounded-full hover:bg-[#F1EDE1] text-[#7C8B9E] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden bg-[#FAF8F2] border border-[#E2DDD0] flex-1 flex items-center justify-center p-2 min-h-[280px]">
                {viewingProof.url.startsWith("data:") || viewingProof.url.startsWith("http") ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={viewingProof.url}
                    alt="Bukti Transfer Pembeli"
                    className="max-h-[62vh] w-auto max-w-full object-contain rounded-xl shadow-sm"
                  />
                ) : (
                  <div className="p-8 text-center text-[#7C8B9E]">
                    <p className="text-sm font-semibold text-[#1E447C]">File Bukti: {viewingProof.url}</p>
                    <p className="text-xs mt-1 text-amber-600">
                      Pesanan ini dibuat sebelum sistem gambar live diaktifkan. Pesanan baru berikutnya akan langsung menampilkan foto screenshot bukti transfer di sini!
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 flex-shrink-0">
                {viewingProof.url.startsWith("data:") && (
                  <a
                    href={viewingProof.url}
                    download={`bukti_bayar_${viewingProof.orderId}.jpg`}
                    className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-colors border border-emerald-300"
                  >
                    Unduh Foto Bukti
                  </a>
                )}
                <button
                  onClick={() => setViewingProof(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#2B5EA9] text-white text-xs font-bold hover:bg-[#1E447C] transition-colors"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <ToastNotification />
    </div>
  );
}
