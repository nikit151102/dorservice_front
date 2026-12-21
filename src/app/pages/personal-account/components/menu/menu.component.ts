import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { JwtService } from '../../../../services/jwt.service';

@Component({
  selector: 'app-menu',
  imports: [CommonModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss'
})
export class MenuComponent implements OnInit {
  @Input() items: any[] = [];
  @Input() service: any;
  @Output() selectTab = new EventEmitter<any>();
  selectedName: string = '';

  constructor(private jwtService: JwtService) { }

  decodedRole: any[] = [];
  isVisible = true;

  toggleVisibility() {
    this.service.setSomeVariable(!this.isVisible);
  }


  ngOnInit(): void {

    if (this.service) {
      this.service.someVariable$.subscribe((value: any) => {
        this.isVisible = value;
      });
    }

    const decodedToken = this.jwtService.getDecodedToken();

    if (decodedToken && decodedToken.role) {
      if (Array.isArray(decodedToken.role)) {
        this.decodedRole = decodedToken.role;
      } else {
        console.error('Ошибка: role не массив!', decodedToken.role);
      }
    } else {
      console.error('Ошибка: Токен не содержит role!', decodedToken);
    }

  }

  hasAccess(access: string): boolean {
    return !access || this.decodedRole.includes(access);
  }

  select(item: any): void {
    this.selectedName = item.name;
    this.selectTab.emit(item);
  }

}
