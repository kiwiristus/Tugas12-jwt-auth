import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// JwtAuthGuard membungkus strategy 'jwt' (JwtStrategy) yang sudah
// didaftarkan sebelumnya. Ketika sebuah route dipasangi @UseGuards(JwtAuthGuard):
// 1. Guard mengekstrak token dari header Authorization
// 2. Guard memverifikasi signature & masa berlaku token menggunakan JWT_SECRET
// 3. Jika valid -> lanjut ke handler, req.user berisi hasil JwtStrategy.validate()
// 4. Jika tidak ada token / invalid / expired -> otomatis melempar 401 Unauthorized
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('Token tidak valid atau kadaluarsa');
    }
    return user;
  }
}
