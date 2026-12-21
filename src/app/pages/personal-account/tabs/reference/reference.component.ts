import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReferenceBookComponent } from './reference-book/reference-book.component';
import { GeneralDocsComponent } from './month-tax-ratio/general-docs.component';
import { MenuComponent } from '../../components/menu/menu.component';

@Component({
  selector: 'app-reference',
  imports: [CommonModule, ReferenceBookComponent, GeneralDocsComponent, MenuComponent],
  templateUrl: './reference.component.html',
  styleUrl: './reference.component.scss'
})
export class ReferenceComponent {

  selectReference: any;

  items: any[] = [
    { code: '030521', name: 'Пользователи', access: '', navigate: ['030521'] },
    { code: '2301356345', name: 'Должности', access: '', navigate: ['2301356345'] },
    { code: '495142', name: 'Назначение товара', access: '', navigate: ['495142'] },
    { code: '924684', name: 'Категории назн. товаров', access: '', navigate: ['924684'] },
    { code: '915825', name: 'Единицы измерения', access: '', navigate: ['915825'] },
    { code: '193452', name: 'Водители', access: '', navigate: ['193452'] },
    { code: '193232', name: 'Сотрудники', access: '', navigate: ['193232'] },
    { code: '146962975', name: 'Коэффициенты', access: '', navigate: ['146962975'] },

    // Элементы, соответствующие закомментированным строкам в references 
    // (раскомментируйте, если они нужны в работе):
    // { code: '925812', name: 'Склады', access: '', navigate: ['925812'] },
    // { code: '103825', name: 'Грузы', access: '', navigate: ['103825'] },
    // { code: '174208', name: 'Карьеры', access: '', navigate: ['174208'] },
    // { code: '592034', name: 'Хранилище', access: '', navigate: ['592034'] },
  ];
  selectedId!: string;

  constructor(private activatedRoute: ActivatedRoute,
    private router: Router) { }

  select(id: string) {
    this.selectedId = id;
    this.selectReference = id;
  }

  executeReference(type: any) {
    this.select(type.code)
  }

  ngOnInit(): void {
    this.select('030521');

  }
}
