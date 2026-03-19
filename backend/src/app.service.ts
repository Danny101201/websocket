import { Injectable } from '@nestjs/common';
import { languages } from '@danny101201/shared';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
  getLanguages() {
    return languages;
  }
}
