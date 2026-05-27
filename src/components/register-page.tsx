'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v4'
import {
  Wallet,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  User,
  Phone,
  MapPin,
  CheckCircle2,
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { api } from '@/lib/api-client'

const registerSchema = z
  .object({
    name: z.string().min(1, 'Nama lengkap wajib diisi'),
    email: z.email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
    phone: z.string().optional(),
    address: z.string().optional(),
    gender: z.enum(['Laki-laki', 'Perempuan']).optional(),
    role: z.enum(['admin', 'bendahara', 'anggota']).default('anggota'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Password tidak cocok',
    path: ['confirmPassword'],
  })

type RegisterFormData = z.infer<typeof registerSchema>

interface RegisterPageProps {
  onSwitchToLogin: () => void
}

export function RegisterPage({ onSwitchToLogin }: RegisterPageProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'anggota',
    },
  })

  const selectedRole = watch('role')

  const onSubmit = async (data: RegisterFormData) => {
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      await api.post('/auth/register', {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        phone: data.phone || undefined,
        address: data.address || undefined,
        gender: data.gender || undefined,
      })

      setSuccess('Registrasi berhasil! Mengalihkan ke halaman login...')

      setTimeout(() => {
        onSwitchToLogin()
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat registrasi')
    } finally {
      setLoading(false)
    }
  }

  const fadeInUp = (delay: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.4 },
  })

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, #047857 0%, #0d9488 40%, #0f766e 70%, #065f46 100%)',
      }}
    >
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #5eead4 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-32 -left-32 w-64 h-64 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #6ee7b7 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-1/4 left-1/4 w-48 h-48 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #99f6e4 0%, transparent 70%)' }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl text-white">
          <CardHeader className="text-center pb-2">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex flex-col items-center gap-3"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
                }}
              >
                <Wallet className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Daftar Akun Baru</h1>
                <p className="text-emerald-200 text-sm mt-1">Buat akun untuk mulai mengelola keuangan</p>
              </div>
            </motion.div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 p-3 rounded-lg bg-red-500/20 border border-red-400/30 text-red-200 text-sm"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-sm"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{success}</span>
                </motion.div>
              )}

              {/* Nama Lengkap */}
              <motion.div {...fadeInUp(0.25)} className="space-y-2">
                <Label htmlFor="name" className="text-emerald-100 text-sm font-medium">
                  Nama Lengkap
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-300" />
                  <Input
                    id="name"
                    placeholder="Masukkan nama lengkap"
                    {...register('name')}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-emerald-300/50 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/30 h-11"
                  />
                </div>
                {errors.name && (
                  <p className="text-red-300 text-xs mt-1">{errors.name.message}</p>
                )}
              </motion.div>

              {/* Email */}
              <motion.div {...fadeInUp(0.3)} className="space-y-2">
                <Label htmlFor="reg-email" className="text-emerald-100 text-sm font-medium">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-300" />
                  <Input
                    id="reg-email"
                    type="email"
                    placeholder="nama@email.com"
                    {...register('email')}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-emerald-300/50 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/30 h-11"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-300 text-xs mt-1">{errors.email.message}</p>
                )}
              </motion.div>

              {/* Password */}
              <motion.div {...fadeInUp(0.35)} className="space-y-2">
                <Label htmlFor="reg-password" className="text-emerald-100 text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-300" />
                  <Input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimal 6 karakter"
                    {...register('password')}
                    className="pl-10 pr-10 bg-white/10 border-white/20 text-white placeholder:text-emerald-300/50 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/30 h-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-300 hover:text-white transition-colors"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-300 text-xs mt-1">{errors.password.message}</p>
                )}
              </motion.div>

              {/* Konfirmasi Password */}
              <motion.div {...fadeInUp(0.4)} className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-emerald-100 text-sm font-medium">
                  Konfirmasi Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-300" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Ulangi password"
                    {...register('confirmPassword')}
                    className="pl-10 pr-10 bg-white/10 border-white/20 text-white placeholder:text-emerald-300/50 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/30 h-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-300 hover:text-white transition-colors"
                    aria-label={
                      showConfirmPassword ? 'Sembunyikan password' : 'Tampilkan password'
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-300 text-xs mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </motion.div>

              {/* Nomor HP */}
              <motion.div {...fadeInUp(0.45)} className="space-y-2">
                <Label htmlFor="phone" className="text-emerald-100 text-sm font-medium">
                  Nomor HP
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-300" />
                  <Input
                    id="phone"
                    placeholder="08xxxxxxxxxx"
                    {...register('phone')}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-emerald-300/50 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/30 h-11"
                  />
                </div>
              </motion.div>

              {/* Alamat */}
              <motion.div {...fadeInUp(0.5)} className="space-y-2">
                <Label htmlFor="address" className="text-emerald-100 text-sm font-medium">
                  Alamat
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-emerald-300" />
                  <Textarea
                    id="address"
                    placeholder="Masukkan alamat lengkap"
                    {...register('address')}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-emerald-300/50 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/30 min-h-[80px]"
                  />
                </div>
              </motion.div>

              {/* Jenis Kelamin */}
              <motion.div {...fadeInUp(0.55)} className="space-y-2">
                <Label className="text-emerald-100 text-sm font-medium">Jenis Kelamin</Label>
                <RadioGroup
                  onValueChange={(val) =>
                    setValue('gender', val as 'Laki-laki' | 'Perempuan')
                  }
                  className="flex gap-6"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem
                      value="Laki-laki"
                      id="male"
                      className="border-white/30 text-emerald-400"
                    />
                    <Label htmlFor="male" className="text-emerald-100 cursor-pointer">
                      Laki-laki
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem
                      value="Perempuan"
                      id="female"
                      className="border-white/30 text-emerald-400"
                    />
                    <Label htmlFor="female" className="text-emerald-100 cursor-pointer">
                      Perempuan
                    </Label>
                  </div>
                </RadioGroup>
              </motion.div>

              {/* Role */}
              <motion.div {...fadeInUp(0.6)} className="space-y-2">
                <Label className="text-emerald-100 text-sm font-medium">Role</Label>
                <Select
                  value={selectedRole}
                  onValueChange={(val) =>
                    setValue('role', val as 'admin' | 'bendahara' | 'anggota')
                  }
                >
                  <SelectTrigger className="w-full bg-white/10 border-white/20 text-white h-11 focus:ring-emerald-400/30">
                    <SelectValue placeholder="Pilih role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="bendahara">Bendahara</SelectItem>
                    <SelectItem value="anggota">Anggota</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>

              {/* Submit Button */}
              <motion.div {...fadeInUp(0.65)} className="pt-1">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 text-white font-semibold text-base shadow-lg transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100"
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    'Daftar'
                  )}
                </Button>
              </motion.div>

              {/* Switch to Login */}
              <motion.div
                {...fadeInUp(0.7)}
                className="text-center pt-1"
              >
                <p className="text-emerald-200/70 text-sm">
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={onSwitchToLogin}
                    className="text-emerald-300 hover:text-white font-semibold transition-colors underline underline-offset-2"
                  >
                    Masuk di sini
                  </button>
                </p>
              </motion.div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
