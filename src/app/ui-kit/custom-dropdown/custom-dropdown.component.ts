import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-custom-dropdown',
  imports: [CommonModule],
  templateUrl: './custom-dropdown.component.html',
  styleUrl: './custom-dropdown.component.scss'
})
export class CustomDropdownComponent {
  @Input() options: any[] = [];
  @Input() optionLabel: string = 'name';
  @Input() optionValue: string = 'value';
  @Input() disabled: boolean = false;
  @Input() selected: any;
  @Output() selectedChange = new EventEmitter<any>();

  isOpen = false;
  searchText = '';

  constructor(private elementRef: ElementRef) {}

  toggleDropdown() {
    if (!this.disabled) {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        this.searchText = '';
      }
    }
  }

  onSearchChange(event: Event) {
    this.searchText = (event.target as HTMLInputElement).value;
  }

  get filteredOptions(): any[] {
    if (!Array.isArray(this.options)) {
      return [];
    }

    const query = this.searchText.trim().toLocaleLowerCase();
    if (!query) {
      return this.options;
    }

    return this.options.filter(option =>
      String(option?.[this.optionLabel] ?? '')
        .toLocaleLowerCase()
        .includes(query)
    );
  }

  selectOption(option: any) {
    this.selected = option[this.optionValue];
    this.selectedChange.emit(this.selected);
    this.isOpen = false;
    this.searchText = '';
  }

  get selectedLabel(): string {
    if (!Array.isArray(this.options)) {
      return 'Выберите';
    }

    const selectedOption = this.options.find(
      opt => opt?.[this.optionValue] === this.selected
    );

    return selectedOption ? selectedOption[this.optionLabel] : 'Выберите';
  }

  @HostListener('document:click', ['$event'])
  handleOutsideClick(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
      this.searchText = '';
    }
  }
}
