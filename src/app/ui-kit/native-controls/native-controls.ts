import { CommonModule } from '@angular/common';
import { Component, Directive, ElementRef, EventEmitter, HostBinding, HostListener, Input, NgModule, Output, QueryList, ContentChildren, TemplateRef, forwardRef, Injectable, AfterViewInit, OnChanges } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BehaviorSubject, Observable } from 'rxjs';

export interface MenuItem { label?: string; icon?: string; command?: (event?: any) => void; routerLink?: any; disabled?: boolean; [key: string]: any; }
export interface UiMessage { severity?: string; summary?: string; detail?: string; life?: number; }

/** App-wide notification bus for the native Angular UI. */
@Injectable({ providedIn: 'root' })
export class MessageService {
  private readonly stream = new BehaviorSubject<UiMessage[]>([]);
  readonly messages$: Observable<UiMessage[]> = this.stream.asObservable();
  add(message: UiMessage): void { const entry = { ...message, life: message.life ?? 4500 }; this.stream.next([...this.stream.value, entry]); setTimeout(() => this.stream.next(this.stream.value.filter(item => item !== entry)), entry.life); }
  addAll(messages: UiMessage[]): void { messages.forEach(message => this.add(message)); }
  clear(): void { this.stream.next([]); }
  remove(index: number): void { this.stream.next(this.stream.value.filter((_, i) => i !== index)); }
}

/** ConfirmationService kept as a small app-owned API for existing injections. */
@Injectable({ providedIn: 'root' })
export class ConfirmationService {
  readonly confirmation$ = new BehaviorSubject<any>(null);
  confirm(options: any): void { this.confirmation$.next(options); }
  close(): void { this.confirmation$.next(null); }
}

@Directive({ selector: 'button[appButton]', standalone: true })
export class AppButtonDirective implements AfterViewInit, OnChanges {
  @Input() label = '';
  @Input() icon = '';
  private ready = false;
  constructor(private host: ElementRef<HTMLButtonElement>) {}
  ngAfterViewInit(): void { this.ready = true; this.syncLabel(); this.host.nativeElement.classList.add('app-action-button'); }
  ngOnChanges(): void { if (this.ready) this.syncLabel(); }
  private syncLabel(): void { const el = this.host.nativeElement; if (!this.label || el.textContent?.trim()) return; const textNode = Array.from(el.childNodes).find(node => node.nodeType === 3); if (textNode) textNode.textContent = this.label; else el.append(this.label); }
}

@Directive({ selector: 'input[appInputText],textarea[appInputText]', standalone: true })
export class AppInputTextDirective {
  @HostBinding('class.app-input') readonly inputClass = true;
}

@Component({ selector: 'app-calendar', standalone: true, imports: [CommonModule], providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AppCalendarComponent), multi: true }], template: `<input class="app-control app-date-control" type="date" [id]="id || null" [value]="nativeValue" [disabled]="disabled" [attr.aria-label]="id || 'Дата'" (input)="handleInput($event)" (blur)="onTouched()">` })
export class AppCalendarComponent implements ControlValueAccessor {
  @Input() id = ''; @Input() showTime = false; @Input() dateFormat = 'dd-mm-yy'; @Input() inputStyleClass = ''; @Input() panelStyleClass = '';
  @Input() disabled = false;
  @Output() onInput = new EventEmitter<any>();
  nativeValue = ''; private current: any = null; private onChange: (v: any) => void = () => {}; onTouched: () => void = () => {};
  writeValue(value: any): void { this.current = value; this.nativeValue = this.toIso(value); }
  registerOnChange(fn: any): void { this.onChange = fn; } registerOnTouched(fn: any): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  handleInput(event: Event): void { const input = event.target as HTMLInputElement; const parsed = input.value ? new Date(`${input.value}T00:00:00`) : null; this.current = parsed; this.onChange(parsed); const formatted = parsed ? [String(parsed.getDate()).padStart(2,'0'), String(parsed.getMonth()+1).padStart(2,'0'), parsed.getFullYear()].join('-') : ''; this.onInput.emit({ target: { value: formatted }, originalEvent: event }); }
  private toIso(value: any): string { if (!value) return ''; if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value; const d = value instanceof Date ? value : new Date(value); if (Number.isNaN(d.getTime())) return ''; return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
}

@Component({ selector: 'app-dropdown', standalone: true, imports: [CommonModule], providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AppDropdownComponent), multi: true }], template: `<select class="app-control app-select-control" [id]="id || null" [disabled]="disabled" [value]="selectValue" (change)="change($event)" (blur)="onTouched()"><option value="">{{ placeholder || 'Выберите значение' }}</option><option *ngFor="let option of options; let i=index" [value]="String(i)">{{ labelOf(option) }}</option></select>` })
export class AppDropdownComponent implements ControlValueAccessor {
  @Input() id=''; private optionList:any[]=[]; @Input() set options(value:any[]){this.optionList=value||[];this.syncSelection();} get options():any[]{return this.optionList;}
  @Input() optionLabel='label'; @Input() optionValue=''; @Input() placeholder=''; @Input() disabled=false;
  ngOnChanges():void { this.syncSelection(); }
  @Output() onChange = new EventEmitter<any>(); selectValue=''; private value:any=null; private onChangeFn:(v:any)=>void=()=>{}; onTouched:()=>void=()=>{};
  writeValue(v:any):void { this.value=v; this.syncSelection(); }
  registerOnChange(fn:any):void { this.onChangeFn=fn; } registerOnTouched(fn:any):void { this.onTouched=fn; } setDisabledState(v:boolean):void { this.disabled=v; }
  String(v:any):string{return String(v);}
  private syncSelection():void { const index=this.options.findIndex(o=>this.optionValue ? o?.[this.optionValue]===this.value : o===this.value); this.selectValue=index<0?'':String(index); }
  labelOf(o:any):string { const v=this.optionLabel ? o?.[this.optionLabel] : o; return v == null ? '' : String(v); }
  change(e:Event):void { const raw=(e.target as HTMLSelectElement).value; const index=raw===''?-1:Number(raw); const item=index<0?undefined:this.options[index]; const value=item===undefined?null:(this.optionValue?item[this.optionValue]:item); this.value=value; this.selectValue=raw; this.onChangeFn(value); this.onChange.emit({ originalEvent:e, value }); }
}

@Component({ selector: 'app-multiselect', standalone: true, imports: [CommonModule, FormsModule], providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AppMultiSelectComponent), multi: true }], template: `<details class="app-multiselect"><summary>{{ summary }}</summary><div class="app-multiselect-panel"><label *ngFor="let option of options"><input type="checkbox" [checked]="isSelected(option)" [disabled]="disabled" (change)="toggle(option, $event)"> {{ labelOf(option) }}</label></div></details>` })
export class AppMultiSelectComponent implements ControlValueAccessor {
  @Input() options:any[]=[]; @Input() optionLabel='label'; @Input() optionValue=''; @Input() placeholder='Выбрать'; @Input() selectedItemsLabel='{0} выбрано'; @Input() appendTo=''; @Input() disabled=false; @Output() onChange=new EventEmitter<any>(); selected:any[]=[]; private onChangeFn:(v:any)=>void=()=>{}; onTouched:()=>void=()=>{};
  get summary():string { return this.selected.length ? `${this.selected.length} выбрано` : this.placeholder; }
  writeValue(v:any):void { this.selected=Array.isArray(v)?v:[]; } registerOnChange(fn:any):void { this.onChangeFn=fn; } registerOnTouched(fn:any):void { this.onTouched=fn; } setDisabledState(v:boolean):void { this.disabled=v; }
  val(o:any):any { return this.optionValue ? o?.[this.optionValue] : o; } labelOf(o:any):string { const v=this.optionLabel ? o?.[this.optionLabel] : o; return v == null ? '' : String(v); } isSelected(o:any):boolean { return this.selected.some(x=>x===this.val(o)); }
  toggle(o:any,e:Event):void { const checked=(e.target as HTMLInputElement).checked, v=this.val(o); this.selected=checked?[...this.selected,v]:this.selected.filter(x=>x!==v); this.onChangeFn(this.selected); this.onChange.emit({value:this.selected}); }
}

@Component({ selector: 'app-input-number', standalone: true, imports: [CommonModule], providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AppInputNumberComponent), multi: true }], template: `<input class="app-control" type="number" [disabled]="disabled" [value]="value ?? ''" (input)="change($event)" (blur)="onTouched()">` })
export class AppInputNumberComponent implements ControlValueAccessor {
  @Input() disabled=false; value:any=null; private onChangeFn:(v:any)=>void=()=>{}; onTouched:()=>void=()=>{}; writeValue(v:any):void{this.value=v;} registerOnChange(fn:any):void{this.onChangeFn=fn;} registerOnTouched(fn:any):void{this.onTouched=fn;} setDisabledState(v:boolean):void{this.disabled=v;} change(e:Event):void{const raw=(e.target as HTMLInputElement).value;this.value=raw===''?null:Number(raw);this.onChangeFn(this.value);}
}

@Directive({ selector: 'ng-template[appTemplate]', standalone: true })
export class AppTemplateDirective { @Input('appTemplate') name=''; constructor(public template:TemplateRef<any>){} }
@Component({ selector: 'app-data-table', standalone: true, imports: [CommonModule], template: `<div class="app-table-wrap"><table class="app-data-table"><thead *ngIf="headerTemplate"><ng-container *ngTemplateOutlet="headerTemplate"></ng-container></thead><tbody><ng-container *ngFor="let row of value; let i=index"><ng-container *ngIf="bodyTemplate; else defaultRow"><ng-container *ngTemplateOutlet="bodyTemplate; context: {$implicit:row,rowIndex:i}"></ng-container></ng-container><ng-template #defaultRow><tr><td>{{ row | json }}</td></tr></ng-template></ng-container></tbody><tfoot *ngIf="footerTemplate"><ng-container *ngTemplateOutlet="footerTemplate"></ng-container></tfoot></table></div>` })
export class AppDataTableComponent {
  @Input() value:any[]=[];
  @ContentChildren(AppTemplateDirective) templates!:QueryList<AppTemplateDirective>;
  get headerTemplate():TemplateRef<any>|null { return this.templates?.find(t=>t.name==='header')?.template ?? null; }
  get bodyTemplate():TemplateRef<any>|null { return this.templates?.find(t=>t.name==='body')?.template ?? null; }
  get footerTemplate():TemplateRef<any>|null { return this.templates?.find(t=>t.name==='footer')?.template ?? null; }
}

@Component({ selector: 'app-dialog', standalone: true, imports: [CommonModule], template: `<div class="app-dialog-backdrop" *ngIf="visible" (click)="backdrop($event)"><section class="app-dialog" role="dialog" aria-modal="true"><header class="app-dialog-header"><h2 *ngIf="header">{{header}}</h2><button *ngIf="closable" type="button" class="app-dialog-close" aria-label="Закрыть" (click)="close()">×</button></header><div class="app-dialog-content"><ng-content></ng-content></div></section></div>` })
export class AppDialogComponent {
  @Input() visible:any=false; @Output() visibleChange=new EventEmitter<any>(); @Input() modal=true; @Input() closable=true; @Input() header=''; @Output() onHide=new EventEmitter<void>();
  close():void { this.visible=false; this.visibleChange.emit(false); this.onHide.emit(); }
  @HostListener('document:keydown.escape') onEscape():void { if (this.visible && this.closable) this.close(); }
  backdrop(e:Event):void { if(e.target===e.currentTarget && !this.modal && this.closable) this.close(); }
}

@Component({ selector: 'app-message-center', standalone: true, imports:[CommonModule], template:`<aside class="app-message-center" aria-live="polite"><div *ngFor="let message of messages; let i=index" class="app-message" [class] = "'app-message app-message--' + (message.severity || 'info')"><div><strong>{{message.summary}}</strong><p>{{message.detail}}</p></div><button type="button" (click)="remove(i)" aria-label="Закрыть">×</button></div></aside>` }) export class AppMessageCenterComponent { messages:UiMessage[]=[]; constructor(private bus:MessageService){this.bus.messages$.subscribe(v=>this.messages=v);} remove(i:number):void{this.bus.remove(i);} }
@Component({ selector: 'app-confirm-dialog', standalone: true, template: '' }) export class AppConfirmDialogComponent {}
@Component({ selector: 'app-dialog-footer', standalone: true, template: '<footer class="app-dialog-footer"><ng-content></ng-content></footer>' }) export class AppDialogFooterComponent {}
@Component({ selector: 'app-progress-indicator', standalone: true, template: '<span class="app-progress-indicator" role="status" aria-label="Загрузка"></span>' }) export class AppProgressIndicatorComponent {}
@Component({ selector: 'app-input-otp', standalone: true, imports:[CommonModule], providers:[{provide:NG_VALUE_ACCESSOR,useExisting:forwardRef(()=>AppInputOtpComponent),multi:true}], template:`<input class="app-control app-otp-control" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" [value]="value" [disabled]="disabled" (input)="change($event)" (blur)="onTouched()">` })
export class AppInputOtpComponent implements ControlValueAccessor { @Input() size=''; value=''; disabled=false; private onChangeFn:(v:any)=>void=()=>{}; onTouched:()=>void=()=>{}; writeValue(v:any):void{this.value=v??'';} registerOnChange(fn:any):void{this.onChangeFn=fn;} registerOnTouched(fn:any):void{this.onTouched=fn;} setDisabledState(v:boolean):void{this.disabled=v;} change(e:Event):void{this.value=(e.target as HTMLInputElement).value.replace(/\D/g,'').slice(0,6);this.onChangeFn(this.value);} }

const UI_DECLARATIONS = [AppButtonDirective,AppInputTextDirective,AppCalendarComponent,AppDropdownComponent,AppMultiSelectComponent,AppInputNumberComponent,AppTemplateDirective,AppDataTableComponent,AppDialogComponent,AppConfirmDialogComponent,AppDialogFooterComponent,AppProgressIndicatorComponent,AppInputOtpComponent,AppMessageCenterComponent];
@NgModule({ imports:[CommonModule,FormsModule,...UI_DECLARATIONS], exports:UI_DECLARATIONS }) export class NativeControlsModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class ButtonModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class InputTextModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class CalendarModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class DialogModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class ConfirmDialogModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class DropdownModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class MultiSelectModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class InputNumberModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class TableModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class InputOtpModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class ProgressSpinnerModule {}
@NgModule({ imports:[NativeControlsModule], exports:[NativeControlsModule] }) export class ToastModule {}
