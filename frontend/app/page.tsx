type Item = {
	id: number;
	name: string;
	price: number;
	stock: number;
};

type ItemsResponse = {
	success: boolean;
	message: string;
	payload: Item[];
};

async function getItems(): Promise<Item[]> {
	const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";
	const res = await fetch(`${apiBase}/items`, { cache: "no-store" });

	if (!res.ok) {
		return [];
	}

	const data = (await res.json()) as ItemsResponse;
	return data.payload || [];
}

export default async function Page() {
	const items = await getItems();

	return (
		<section>
			<h1 className="title">Daftar Barang</h1>
			<p className="subtitle">Semua barang yang dijual</p>

			{items.length === 0 ? (
				<div className="card empty">Belum ada data barang.</div>
			) : (
				<div className="grid">
					{items.map((item) => (
						<div className="card" key={item.id}>
							<div className="card-title">{item.name}</div>
							<div className="card-row">
								<span>Harga</span>
								<span>Rp {item.price.toLocaleString("id-ID")}</span>
							</div>
							<div className="card-row">
								<span>Stok</span>
								<span>{item.stock}</span>
							</div>
						</div>
					))}
				</div>
			)}
		</section>
	);
}
