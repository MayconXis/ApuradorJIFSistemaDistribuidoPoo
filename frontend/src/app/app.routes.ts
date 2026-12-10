import { Routes } from '@angular/router';

import { Classificacao } from './pages/classificacao';
import { Cluster } from './pages/cluster';
import { Registrar } from './pages/registrar';

export const routes: Routes = [
  { path: '', redirectTo: 'registrar', pathMatch: 'full' },
  { path: 'registrar', component: Registrar, title: 'Registrar resultado · Apurador JIF' },
  { path: 'classificacao', component: Classificacao, title: 'Classificação · Apurador JIF' },
  { path: 'cluster', component: Cluster, title: 'Cluster · Apurador JIF' },
  { path: '**', redirectTo: 'registrar' },
];
