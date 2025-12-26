'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import Link from 'next/link';

export default function LoginPage() {
    const router = useRouter();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [loginType, setLoginType] = useState<'email' | 'agentId'>('email');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    identifier,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Login failed');
                setLoading(false);
                return;
            }

            // Redirect based on role
            const dashboardUrl = data.user.role === 'ADMIN' ? '/admin/dashboard' : '/agent/dashboard';

            // Use window.location.replace for a hard redirect to ensure the middleware and layout re-run
            window.location.replace(dashboardUrl);
        } catch (err) {
            console.error('Login submit error:', err);
            setError('An error occurred. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700 p-4">
            <div className="w-full max-w-md">
                {/* Logo/Header */}
                <div className="text-center mb-8">
                    <div className="bg-white rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center shadow-lg">
                        <span className="text-4xl">💰</span>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Pigmy Collection</h1>
                    <p className="text-primary-100">Daily Money Collection App</p>
                </div>

                {/* Login Form */}
                <div className="bg-white rounded-lg shadow-xl p-6">
                    <form onSubmit={handleSubmit}>
                        {/* Login Type Toggle */}
                        <div className="flex gap-2 mb-6">
                            <Button
                                type="button"
                                variant={loginType === 'email' ? 'primary' : 'secondary'}
                                size="sm"
                                fullWidth
                                onClick={() => setLoginType('email')}
                            >
                                Email
                            </Button>
                            <Button
                                type="button"
                                variant={loginType === 'agentId' ? 'primary' : 'secondary'}
                                size="sm"
                                fullWidth
                                onClick={() => setLoginType('agentId')}
                            >
                                Agent ID
                            </Button>
                        </div>

                        {/* Identifier Input */}
                        <Input
                            label={loginType === 'email' ? 'Email' : 'Agent ID'}
                            type={loginType === 'email' ? 'email' : 'text'}
                            placeholder={loginType === 'email' ? 'your@email.com' : 'AGT001'}
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            required
                            autoComplete={loginType === 'email' ? 'email' : 'username'}
                        />

                        {/* Password Input */}
                        <Input
                            label="Password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />

                        {/* Error Message */}
                        {error && (
                            <div className="mb-4 p-3 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            fullWidth
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="spinner" />
                                    Logging in...
                                </span>
                            ) : (
                                'Login'
                            )}
                        </Button>
                    </form>

                    {/* Sign Up Link */}
                    <p className="text-center text-sm text-gray-600 mt-6">
                        Don't have an account?{' '}
                        <Link href="/signup" className="text-primary-600 font-semibold hover:underline">
                            Register now
                        </Link>
                    </p>

                    {/* Demo Credentials */}
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg text-xs text-gray-600">
                        <p className="font-semibold mb-2">Demo Credentials:</p>
                        <p>Admin: admin@pigmy.com / admin123</p>
                        <p>Agent: AGT001 / agent123</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
