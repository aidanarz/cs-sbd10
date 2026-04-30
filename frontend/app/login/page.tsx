"use client";

import type { FormEvent } from "react";
import { useState } from "react";

type LoginResponse = {
	success: boolean;
	message: string;
	payload?: {
		token?: string;
		user?: {
			id: number;
			name: string;
			email: string;
			balance: number;
		};
	};
};

export default function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [status, setStatus] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setLoading(true);
		setStatus(null);

		try {
			const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";
			const res = await fetch(`${apiBase}/auth/login`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password }),
			});

			const data = (await res.json()) as LoginResponse;

			if (!res.ok || !data.success) {
				setStatus(data.message || "Login gagal");
			} else {
				const token = data.payload?.token;
				if (token) {
					localStorage.setItem("token", token);
				}
				setStatus("Login berhasil");
			}
		} catch (error) {
			setStatus("Terjadi kesalahan saat login");
		} finally {
			setLoading(false);
		}
	};

	return (
		<section className="form-section">
			<div className="auth-header">
				<h1 className="auth-title">Login</h1>
				<p className="auth-subtitle">Enter your credentials to access your account</p>
			</div>

			<form className="form" onSubmit={handleSubmit}>
				<label className="label">
					Email
					<input
						className="input"
						type="email"
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						placeholder="you@example.com"
						required
					/>
				</label>

				<label className="label">
					Password
					<input
						className="input"
						type="password"
						value={password}
						onChange={(event) => setPassword(event.target.value)}
						placeholder="••••••••"
						required
					/>
				</label>

				<button className="button" type="submit" disabled={loading}>
					{loading ? "Memproses..." : "Login"}
				</button>
			</form>

			<div className="auth-footer">
				<a href="#">Forgot your password?</a>
				<a href="/register">Don't have an account? Sign up</a>
			</div>

			{status && <div className="status">{status}</div>}
		</section>
	);
}
