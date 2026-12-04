import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { COMBO, ID_BURGER_DEL_MES, PLATOS } from '../../../../data/datos';
import { ComandaService, SALUDO } from '../comanda/comanda.service';
import { ComboComponent } from './combo.component';

// El Combo Sofá en la web: La Presidencial (burger del mes) no se puede elegir. Se
// comprueba en lo que ve el cliente (selectores y texto) y en lo que llega por WhatsApp.
describe('Combo Sofá en la web', () => {
  let fixture: ComponentFixture<ComboComponent>;
  let el: HTMLElement;
  let comanda: ComandaService;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [ComboComponent] }).compileComponents();
    fixture = TestBed.createComponent(ComboComponent);
    fixture.detectChanges();
    el = fixture.nativeElement as HTMLElement;
    comanda = TestBed.inject(ComandaService);
  });

  const selects = () => [...el.querySelectorAll<HTMLSelectElement>('.combo__select')];
  const apuntar = () => {
    el.querySelector<HTMLButtonElement>('.combo__boton')!.click();
    fixture.detectChanges();
  };

  it('La Presidencial es la burger del mes y está excluida del combo en carta.json', () => {
    expect(PLATOS.get(ID_BURGER_DEL_MES)!.nombre).toBe('La Presidencial');
    expect(COMBO.excluidas).toContain(ID_BURGER_DEL_MES);
  });

  it('no sale en ninguno de los dos selectores (ni el menú infantil)', () => {
    expect(selects().length).toBe(2);
    for (const s of selects()) {
      const valores = [...s.options].map((o) => o.value);
      const textos = [...s.options].map((o) => o.textContent!.trim());
      expect(valores).not.toContain('hamburguesa-del-mes');
      expect(valores).not.toContain('menu-infantil');
      expect(textos.join(' | ')).not.toContain('La Presidencial');
      expect(textos).toEqual([
        'La Kanalla',
        'La Ramona 2.0',
        'La Necesaria (vegana)',
        'La Clásica (+1€)',
        'La Sinvergüenza',
        'La Puerca (+1€)',
        'La Bribona',
      ]);
    }
  });

  it('el texto del combo dice que la del mes, La Presidencial, no entra', () => {
    expect(el.querySelector('.combo__regla')!.textContent!.trim()).toBe(
      'Entran todas las burgers de la carta menos la del mes (La Presidencial) y el menú infantil. La Puerca y La Clásica, +1 € cada una.',
    );
  });

  it('apuntado desde la web, el WhatsApp lleva las burgers elegidas y nunca La Presidencial', () => {
    apuntar();
    expect(comanda.combos()).toBe(1);
    const m = comanda.mensaje();
    expect(m).toContain('1 x COMBO SOFÁ (La Kanalla + La Ramona 2.0, ración de patatas y tequeños): 35,00€');
    expect(m).not.toContain('La Presidencial');
  });

  it('aunque se fuerce en el selector (DOM manipulado), no entra en la comanda ni en el WhatsApp', () => {
    const s = selects()[0];
    s.add(new Option('La Presidencial', 'hamburguesa-del-mes'));
    s.value = 'hamburguesa-del-mes';
    s.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    apuntar();
    expect(comanda.lineas().length).toBe(0);
    expect(comanda.mensaje()).toBe(SALUDO);
  });
});
