import { FinanceEntry } from "@/types";

export const initialFinanceEntries: FinanceEntry[] = [
  // --- 30 NOVEMBER 2026 (SENIN) ---
  {
    id: "FIN-INIT-19",
    type: "expense",
    title: "Beli bumbu shilin",
    amount: 41100,
    dayLabel: "Senin, 30 Nov 2026",
    notes: "Pakai uang pribadi / talangan (belum ambil dari kas)",
    createdAt: "2026-11-30T10:02:00.000Z",
  },
  {
    id: "FIN-INIT-18",
    type: "expense",
    title: "Beli risol matcha",
    amount: 34000,
    dayLabel: "Senin, 30 Nov 2026",
    notes: "Pakai uang pribadi / talangan (belum ambil dari kas)",
    createdAt: "2026-11-30T10:01:00.000Z",
  },

  // --- 29 NOVEMBER 2026 (MINGGU) & PT-PT PART 2 ---
  {
    id: "FIN-INIT-17",
    type: "expense",
    title: "Ayam ojak 2kg + bumbu 2 renceng",
    amount: 124000,
    dayLabel: "Minggu, 29 Nov 2026",
    notes: "Pakai uang pribadi / talangan (belum ambil dari kas)",
    createdAt: "2026-11-29T10:03:00.000Z",
  },
  {
    id: "FIN-INIT-16",
    type: "expense",
    title: "Beli risol 3x",
    amount: 64775,
    dayLabel: "Minggu, 29 Nov 2026",
    notes: "Pakai uang pribadi / talangan (belum ambil dari kas)",
    createdAt: "2026-11-29T10:02:00.000Z",
  },
  {
    id: "FIN-INIT-15",
    type: "income",
    title: "PT-PT Part 2 (2 Anggota x Rp 30.000)",
    amount: 60000,
    dayLabel: "Minggu, 29 Nov 2026",
    notes: "Sudah bayar: Lituy, Raihan (7 anggota lain belum)",
    createdAt: "2026-11-29T10:01:00.000Z",
  },

  // --- 28 NOVEMBER 2026 (SABTU) / PELUNASAN AYAM OJAK ---
  {
    id: "FIN-INIT-10",
    type: "expense",
    title: "Ayam Ojak + bumbu (Lunas)",
    amount: 105000,
    dayLabel: "Sabtu, 28 Nov 2026",
    notes: "Dibayar dari penghasilan hari Kamis Rp 210.000 (sisa penghasilan Kamis: Rp 105.000)",
    createdAt: "2026-11-28T09:47:00.000Z",
  },

  // --- 26 NOVEMBER 2026 (KAMIS) ---
  {
    id: "FIN-INIT-14",
    type: "expense",
    title: "Beli minyak, tusuk sate, kantong kresek, plastik mika",
    amount: 50000,
    dayLabel: "Kamis, 26 Nov 2026",
    createdAt: "2026-11-26T10:04:00.000Z",
  },
  {
    id: "FIN-INIT-13",
    type: "expense",
    title: "Bumbu silin",
    amount: 44400,
    dayLabel: "Kamis, 26 Nov 2026",
    createdAt: "2026-11-26T10:03:00.000Z",
  },
  {
    id: "FIN-INIT-12",
    type: "expense",
    title: "Beli minyak",
    amount: 17500,
    dayLabel: "Kamis, 26 Nov 2026",
    createdAt: "2026-11-26T10:02:00.000Z",
  },
  {
    id: "FIN-INIT-11",
    type: "expense",
    title: "Beli gas",
    amount: 33500,
    dayLabel: "Kamis, 26 Nov 2026",
    createdAt: "2026-11-26T10:01:00.000Z",
  },

  // --- 25 NOVEMBER 2026 (RABU) ---
  {
    id: "FIN-INIT-09",
    type: "expense",
    title: "Beli risol coklat",
    amount: 22700,
    dayLabel: "Rabu, 25 Nov 2026",
    createdAt: "2026-11-25T10:03:00.000Z",
  },
  {
    id: "FIN-INIT-08",
    type: "expense",
    title: "Beli saus keju",
    amount: 34900,
    dayLabel: "Rabu, 25 Nov 2026",
    createdAt: "2026-11-25T10:02:00.000Z",
  },
  {
    id: "FIN-INIT-07",
    type: "expense",
    title: "Beli packaging kentang + chickchick",
    amount: 27600,
    dayLabel: "Rabu, 25 Nov 2026",
    createdAt: "2026-11-25T10:01:00.000Z",
  },

  // --- 24 NOVEMBER 2026 (SELASA) ---
  {
    id: "FIN-INIT-06",
    type: "expense",
    title: "Beli risol",
    amount: 50000,
    dayLabel: "Selasa, 24 Nov 2026",
    createdAt: "2026-11-24T10:04:00.000Z",
  },
  {
    id: "FIN-INIT-05",
    type: "expense",
    title: "Beli kentang",
    amount: 31000,
    dayLabel: "Selasa, 24 Nov 2026",
    createdAt: "2026-11-24T10:03:00.000Z",
  },
  {
    id: "FIN-INIT-04",
    type: "expense",
    title: "Packaging risol dan packaging saos keju",
    amount: 32947,
    dayLabel: "Selasa, 24 Nov 2026",
    createdAt: "2026-11-24T10:02:00.000Z",
  },
  {
    id: "FIN-INIT-03",
    type: "income",
    title: "PT-PT Fairuz (Pairus)",
    amount: 30000,
    dayLabel: "Selasa, 24 Nov 2026",
    notes: "Iuran modal Rp 30.000",
    createdAt: "2026-11-24T10:01:00.000Z",
  },

  // --- 23 NOVEMBER 2026 (SENIN) ---
  {
    id: "FIN-INIT-02",
    type: "expense",
    title: "Beli gelas cup",
    amount: 48000,
    dayLabel: "Senin, 23 Nov 2026",
    createdAt: "2026-11-23T10:01:00.000Z",
  },

  // --- 21 NOVEMBER 2026 (SABTU) ---
  {
    id: "FIN-INIT-01B",
    type: "income",
    title: "PT-PT Nande (Nanduy)",
    amount: 30000,
    dayLabel: "Sabtu, 21 Nov 2026",
    notes: "Iuran modal Rp 30.000",
    createdAt: "2026-11-21T10:03:00.000Z",
  },
  {
    id: "FIN-INIT-01A",
    type: "expense",
    title: "Beli tepung shilin",
    amount: 30400,
    dayLabel: "Sabtu, 21 Nov 2026",
    createdAt: "2026-11-21T10:02:00.000Z",
  },
  {
    id: "FIN-INIT-01",
    type: "income",
    title: "PT-PT Awal (7 Anggota x Rp 30.000)",
    amount: 210000,
    dayLabel: "Sabtu, 21 Nov 2026",
    notes: "Agoy, Reza, Lituy, Raihan, Gea, Raka, Ojak",
    createdAt: "2026-11-21T10:01:00.000Z",
  },
];
