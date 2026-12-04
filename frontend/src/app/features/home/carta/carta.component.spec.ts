import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ComandaService } from '../comanda/comanda.service';
import { TicketComponent } from '../comanda/ticket.component';
import { CartaComponent } from './carta.component';

describe('La carta: burger del mes', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  function render<T>(cmp: Type<T>): HTMLElement {
    const fixture = TestBed.createComponent(cmp);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('La Presidencial sale destacada con su etiqueta, precio, descripción y foto', () => {
    const el = render(CartaComponent);
    const ficha = el.querySelector('.destacada--mes')!;
    expect(ficha).not.toBeNull();
    expect(ficha.querySelector('.destacada__k')!.textContent!.trim()).toBe('Burger del mes');
    expect(ficha.querySelector('.destacada__nombre')!.textContent!.trim()).toBe('La Presidencial');
    expect(ficha.querySelector('.destacada__precio')!.textContent!.trim()).toBe('16,00€');
    expect(ficha.querySelector('.plato__desc')!.textContent!.trim()).toBe(
      'Carne de chuletón de vaca madurado, queso Monterey y cebolla caramelizada, todo ello en nuestro nuevo pan brioche de queso.',
    );
    const img = ficha.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('/images/recorte-la-presidencial-720.webp');
    expect(img.getAttribute('alt')).toMatch(/^La Presidencial/);
    expect(ficha.querySelector('source[type="image/avif"]')!.getAttribute('srcset')).toContain('recorte-la-presidencial-912.avif 912w');
  });

  it('no se repite en la lista y no queda ninguna ficha genérica ni «Consultar»', () => {
    const el = render(CartaComponent);
    const nombres = [...el.querySelectorAll('.platos--dos .plato__nombre')].map((n) => n.textContent!.trim());
    expect(nombres.some((n) => n.startsWith('La Presidencial'))).toBe(false);
    expect(el.textContent).not.toMatch(/hamburguesa del mes|consultar/i);
  });

  it('«Apúntala» la apunta en la comanda y el ticket la suma sin notas de «a consultar»', () => {
    const el = render(CartaComponent);
    el.querySelector<HTMLButtonElement>('.destacada--mes .destacada__btn')!.click();
    const comanda = TestBed.inject(ComandaService);
    expect(comanda.lineas().map((l) => [l.nombre, l.precio])).toEqual([['La Presidencial', 1600]]);
    // jsdom no trae matchMedia (lo usa la animación del ticket): «reducir movimiento»
    vi.stubGlobal('matchMedia', (media: string) => ({ matches: true, media, addEventListener() {}, removeEventListener() {} }));
    const ticket = render(TicketComponent);
    vi.unstubAllGlobals();
    expect(ticket.querySelector('.ticket__precio')!.textContent!.trim()).toBe('16,00€');
    expect(ticket.querySelector('.ticket__suma')!.textContent!.trim()).toBe('18,00€');
    expect(ticket.textContent).not.toMatch(/consultar/i);
  });
});
