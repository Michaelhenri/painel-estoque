import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GuerraService } from '../../services/guerra';

@Component({
  selector: 'app-sheets-modal',
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (guerra.showSheetsModal()) {
      <div
        class="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        (click)="guerra.showSheetsModal.set(false)">
        <div
          class="bg-[#212121] border border-[#3a3a3a] rounded-lg max-w-2xl w-full shadow-2xl overflow-hidden text-xs"
          (click)="$event.stopPropagation()">
          
          <div class="px-5 py-4 bg-[#1a1a1a] border-b border-[#303030] flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <h2 class="text-base font-bold text-white">Conectar com Google Forms & Sheets (Automático)</h2>
            </div>
            <button
              type="button"
              (click)="guerra.showSheetsModal.set(false)"
              class="text-neutral-400 hover:text-white cursor-pointer">
              ✕
            </button>
          </div>

          <div class="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
            <p class="text-neutral-300 leading-relaxed">
              O script abaixo lê automaticamente todas as colunas de produtos da sua aba <strong>GUERRA DO DIA</strong> e importa qualquer requisição nova como <strong>1. PENDENTE</strong> e sem separador atribuído, para que quem assumir no estoque defina seu nome e o status.
            </p>

            <div class="bg-[#161616] p-3.5 rounded border border-[#303030] space-y-2">
              <label class="block font-bold text-sky-400 uppercase">
                1. Cole aqui o Link do Web App (Google Apps Script):
              </label>
              <div class="flex gap-2">
                <input
                  type="url"
                  [ngModel]="urlInput()"
                  (ngModelChange)="urlInput.set($event)"
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  class="flex-1 bg-[#0f0f0f] border border-[#3a3a3a] rounded px-3 py-2 text-white outline-none focus:border-emerald-400" />
                <button
                  type="button"
                  (click)="saveAndSync()"
                  class="px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer shrink-0">
                  Salvar e Sincronizar
                </button>
              </div>
            </div>

            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-neutral-200 uppercase">
                  2. Código para colar na sua Planilha (Extensões → Apps Script):
                </span>
                <button
                  type="button"
                  (click)="copyAppsScript()"
                  class="px-2.5 py-1 rounded bg-[#2e2e2e] hover:bg-[#3a3a3a] text-sky-400 font-semibold cursor-pointer">
                  {{ copiedScript() ? '✓ Copiado!' : 'Copiar Código' }}
                </button>
              </div>

              <pre class="bg-[#111111] border border-[#2c2c2c] rounded p-3 text-[11px] text-emerald-300 overflow-x-auto font-mono leading-relaxed">{{ appsScriptSnippet }}</pre>
            </div>
          </div>

          <div class="px-5 py-3 bg-[#1a1a1a] border-t border-[#303030] flex justify-end">
            <button
              type="button"
              (click)="guerra.showSheetsModal.set(false)"
              class="px-4 py-1.5 rounded bg-[#2f2f2f] hover:bg-[#3a3a3a] text-white font-semibold cursor-pointer">
              Fechar
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class SheetsModal {
  readonly guerra = inject(GuerraService);
  readonly urlInput = signal<string>(this.guerra.sheetsApiUrl());
  readonly copiedScript = signal<boolean>(false);

  readonly appsScriptSnippet = `function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("GUERRA DO DIA") || ss.getSheets()[0];
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var result = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[0] && !row[2]) continue;

    var produtos = [];
    for (var col = 5; col < headers.length; col++) {
      var nomeProduto = String(headers[col] || "").trim();
      var qtd = row[col];
      if (nomeProduto && qtd !== "" && qtd !== null && qtd !== 0 && !nomeProduto.startsWith("FINALIZAR") && !nomeProduto.startsWith("STATUS") && !nomeProduto.startsWith("OBSERVA")) {
        produtos.push({ nome: nomeProduto, quantidade: qtd });
      }
    }

    var timestamp = row[0] instanceof Date ? row[0] : new Date();
    var horaStr = Utilities.formatDate(timestamp, Session.getScriptTimeZone(), "HH:mm:ss");
    var dataStr = Utilities.formatDate(timestamp, Session.getScriptTimeZone(), "dd/MM/yyyy");

    result.push({
      id: "row-" + (i + 1),
      rowNumber: i + 1,
      solicitante: String(row[2] || "SOLICITANTE").toUpperCase(),
      observacao: "REQUISIÇÃO DE ESTOQUE",
      hora: horaStr,
      data: dataStr,
      colaborador: "",
      email: String(row[1] || ""),
      status: "1. PENDENTE",
      produtos: produtos
    });
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  saveAndSync(): void {
    this.guerra.saveApiUrl(this.urlInput());
    this.guerra.showSheetsModal.set(false);
  }

  copyAppsScript(): void {
    navigator.clipboard?.writeText(this.appsScriptSnippet);
    this.copiedScript.set(true);
    setTimeout(() => this.copiedScript.set(false), 2500);
  }
}