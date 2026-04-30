"use client";

import type { FormEvent } from "react";
import { useState } from "react";

type RegisterResponse = {
	success: boolean;
	message: string;
};

export default function RegisterPage() {
	const [name, setName] = useState("");
	const [username, setUsername] = useState("");
	const [email, setEmail] = useState("");
	const [phone, setPhone] = useState("");
	const [password, setPassword] = useState("");
	const [status, setStatus] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setLoading(true);
		setStatus(null);

		try {
			const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";
			const res = await fetch(`${apiBase}/user/register`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ name, username, email, phone, password }),
			});

			const data = (await res.json()) as RegisterResponse;

			if (!res.ok || !data.success) {
				setStatus(data.message || "Registrasi gagal");
			} else {
				setStatus("Registrasi berhasil");
			}
		} catch (error) {
			setStatus("Terjadi kesalahan saat registrasi");
		} finally {
			setLoading(false);
		}
	};

	return (
		<section className="form-section">
			<div className="auth-header">
				<h1 className="auth-title">Register</h1>
				<p className="auth-subtitle">Create an account to start shopping</p>
			</div>

			<form className="form" onSubmit={handleSubmit}>
				<label className="label">
					Name
					<input
						className="input"
						type="text"
						value={name}
						onChange={(event) => setName(event.target.value)}
						placeholder="Jane Doe"
						required
					/>
				</label>

				<label className="label">
					Username
					<input
						className="input"
						type="text"
						value={username}
						onChange={(event) => setUsername(event.target.value)}
						placeholder="janedoe"
						required
					/>
				</label>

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
					Phone Number
					<input
						className="input"
						type="tel"
						value={phone}
						onChange={(event) => setPhone(event.target.value)}
						placeholder="+62 8xx xxxx xxxx"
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
					{loading ? "Memproses..." : "Sign up"}
				</button>
			</form>

			<div className="auth-footer">
				<a href="/login">Already have an account? Login</a>
			</div>

			{status && <div className="status">{status}</div>}
		</section>
	);
}
