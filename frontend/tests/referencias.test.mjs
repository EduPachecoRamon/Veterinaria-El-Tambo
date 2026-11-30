import test from 'node:test';
import assert from 'node:assert/strict';
import {referencias,recursosCuidado} from '../src/data/referencias.js';

test('La guía de productos conserva IDs únicos y fuentes HTTPS',()=>{
  assert.ok(referencias.length>=40);
  assert.equal(new Set(referencias.map(p=>p.id)).size,referencias.length);
  for(const p of referencias){
    assert.ok(p.nombre&&p.descripcion&&p.fuente&&p.arte);
    assert.ok(['Perro','Gato','Ambos'].includes(p.especie));
    assert.equal(new URL(p.url).protocol,'https:');
    assert.equal(Object.hasOwn(p,'precio'),false);
    assert.equal(Object.hasOwn(p,'disponible'),false);
  }
});

test('Los recursos de cuidado cuentan con fuentes externas HTTPS',()=>{
  assert.ok(recursosCuidado.length>=3);
  for(const r of recursosCuidado){
    assert.ok(r.titulo&&r.descripcion&&r.fuente);
    assert.equal(new URL(r.url).protocol,'https:');
  }
});
