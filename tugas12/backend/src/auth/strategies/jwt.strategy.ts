import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      // Ambil token dari header: Authorization: Bearer <token>
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // Passport akan otomatis menolak token yang sudah expired
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  // Method ini dipanggil otomatis oleh Passport SETELAH token berhasil
  // diverifikasi signature & expiry-nya. Jika lolos, payload token
  // (hasil decode) masuk ke parameter `payload` di bawah ini.
  async validate(payload: { sub: number; email: string; role: string }) {
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      // Jika user sudah dihapus dari database tapi tokennya masih ada
      throw new UnauthorizedException('User tidak ditemukan');
    }
    // Apapun yang di-return di sini akan menjadi req.user di controller
    return { userId: user.id, email: user.email, role: user.role };
  }
}
