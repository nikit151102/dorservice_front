import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { DirectorService } from '../stats/director.service';
import { MenuComponent } from '../../components/menu/menu.component';

@Component({
  selector: 'app-principal',
  imports: [RouterOutlet, MenuComponent],
  templateUrl: './principal.component.html',
  styleUrl: './principal.component.scss'
})
export class PrincipalComponent implements OnInit {

    items: any[] = [
    { code: '349143', name: 'ЗП сотрудников', access: '', managerDocType: 0, navigate: ['349246'] },
    // { code: '349246', name: 'ЗП водителей', access: '', managerDocType: 0, navigate: ['349143'] },
    // { code: '341652', name: 'Налоги', access: '', managerDocType: 2, navigate: ['341652'] },
    // { code: '305641', name: 'Платон', access: '', managerDocType: 2, navigate: ['305641'] },
  ];

  selectedTab: any;
  selectedTabConfig: any;
  contentWidth: any;
  constructor(private router: Router, private activatedRoute: ActivatedRoute, public directorService: DirectorService) { }

  ngOnInit(): void {
    this.directorService.setSomeVariable(true);
    this.directorService.someVariable$.subscribe((value: any) => {
      this.contentWidth = value
        ? 'calc(100% - 290px)'
        : 'calc(100% - 120px)';
    });

    // this.directorService.connectToWebSocket();
  }

  onSelectTab(selectTab: any) {
    console.log('selectTab', selectTab);

    this.selectedTab = selectTab.code;
    sessionStorage.setItem('managerDocType', selectTab.managerDocType);
    this.directorService.selectManagerDocType = selectTab.managerDocType;
    let navigatePath;

    if (typeof selectTab.navigate === 'function') {
      navigatePath = selectTab.navigate(selectTab);  // Вызываем функцию
    } else {
      navigatePath = selectTab.navigate;             // Просто массив
    }

    this.router.navigate(navigatePath, { relativeTo: this.activatedRoute });
  }



}
