import type { ReactNode } from "react";

export const metadata = {
	title: "SBD Store",
	description: "Simple frontend for SBD Store",
};

export default function RootLayout({
	children,
}: {
	children: ReactNode;
}) {
	return (
		<html lang="en">
			<body>
				<div className="page">
					<header className="topbar">
						<div className="brand">SBD Store</div>
						<nav className="nav">
							<a href="/">Items</a>
							<a href="/login">Login</a>
							<a href="/register">Register</a>
						</nav>
					</header>
					<main className="container">{children}</main>
				</div>
			</body>
		</html>
	);
}
