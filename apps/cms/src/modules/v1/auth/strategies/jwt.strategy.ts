import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService, CacheService } from '@thmanya/backend-core';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly CACHE_TTL = 300; // 5 minutes
  private readonly CACHE_KEYS = {
    JWT_USER: (userId: string) => `jwt:user:${userId}`,
  };

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private cacheService: CacheService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET') || 'jwt-secret-key',
    });
  }

  async validate(payload: any) {
    const userId = payload.sub;
    const cacheKey = this.CACHE_KEYS.JWT_USER(userId);
    
    const user = await this.cacheService.getOrSet(
      cacheKey,
      async () => {
        return this.prisma.adminUser.findUnique({
          where: { id: userId },
        });
      },
      this.CACHE_TTL,
    );

    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    return { userId: user.id, email: user.email, role: user.role };
  }
}

