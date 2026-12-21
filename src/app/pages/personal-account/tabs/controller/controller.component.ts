import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, RouterOutlet } from '@angular/router';
import { DirectorService } from '../stats/director.service';
import { ControllerService } from './controller.service';
import { MenuComponent } from '../../components/menu/menu.component';


@Component({
  selector: 'app-controller',
  imports: [RouterOutlet, MenuComponent],
  templateUrl: './controller.component.html',
  styleUrl: './controller.component.scss'
})
export class ControllerComponent implements OnInit {

  items: any[] = [
    // { code: '349143', name: 'ЗП сотрудников', access: '', managerDocType: 0, navigate: ['349143'] },
    { code: '349246', name: 'ЗП водителей', access: '', managerDocType: 0, navigate: ['349246'] },
    { code: '341652', name: 'Налоги', access: '', managerDocType: 2, navigate: ['341652'] },
    { code: '305641', name: 'Платон', access: '', managerDocType: 2, navigate: ['305641'] },
  ];


  selectedTab: any;
  selectedTabConfig: any;
  contentWidth: any;
  constructor(private router: Router, private activatedRoute: ActivatedRoute, private controllerService: ControllerService, public directorService:DirectorService) { }

  ngOnInit(): void {
    this.controllerService.setSomeVariable(true);
    this.controllerService.someVariable$.subscribe((value: any) => {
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
    this.controllerService.selectManagerDocType = selectTab.managerDocType;
    let navigatePath;

    if (typeof selectTab.navigate === 'function') {
      navigatePath = selectTab.navigate(selectTab);  // Вызываем функцию
    } else {
      navigatePath = selectTab.navigate;             // Просто массив
    }

    this.router.navigate(navigatePath, { relativeTo: this.activatedRoute });
  }



}
