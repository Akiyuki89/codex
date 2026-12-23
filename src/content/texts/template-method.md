## Definição

> [!definicao]
>
> O **Template Method** (Método Gabarito ou Molde) é um padrão que define o “esqueleto” de um passo a passo em um lugar central, mas deixa que outros pedaços do código preencham os detalhes específicos de alguns desses passos, sem poder alterar a ordem em que as coisas acontecem.

> [!analogia] A analogia da máquina de bebidas quentes
>
> Imagine o funcionamento interno de uma máquina automática de bebidas. O roteiro de preparo dela é estrito e nunca muda:
>
> 1. Ferver a água.
> 2. Preparar a bebida.
> 3. Despejar no copo.
> 4. Adicionar complementos.
>
> Esse roteiro rígido é o “Template”. No entanto, a máquina permite que o usuário escolha a bebida.

---

| Passo | Café | Chá |
| --- | --- | --- |
| 2. Preparar a bebida | filtrar o pó de café | mergulhar o sachê |
| 4. Adicionar complementos | adicionar açúcar e leite | adicionar limão |

A máquina garante que a sequência das etapas aconteça da forma certa (para ninguém tentar pôr o açúcar antes de ter o copo), mas deixa o conteúdo de cada etapa flexível.

Na programação, você usa esse padrão quando tem várias rotinas no sistema que executam exatamente as mesmas etapas lógicas, mas com pequenas variações no meio do caminho (como geradores de relatórios em PDF, Excel ou Word). Você escreve a ordem de execução (o roteiro) em uma “classe pai” e deixa lacunas abertas para que as “classes filhas” preencham apenas as partes que mudam.

> [!sim] Por que ele é útil?
>
> - **Fim do código repetido ([DRY](/conceitos/dry)):** você escreve a estrutura comum, a validação de erros e os passos genéricos uma vez só no molde principal. As subclasses se preocupam exclusivamente em escrever o que as torna únicas.
> - **Protege a estrutura de erros:** o esqueleto é ditado pela classe pai. As classes filhas não devem bagunçar a lógica principal (como tentar salvar algo no banco de dados antes de validar os dados); elas só agem no momento exato em que o “Template” chama por elas.
> - **Extensão rápida:** se amanhã você precisar criar o processo de “Chocolate Quente”, não vai precisar reinventar a lógica de aquecer a água ou despachar o copo. Você apenas herda o modelo base e preenche as duas lacunas que definem o sabor do chocolate.

## Código de exemplo

O **Template Method** define a sequência fixa do algoritmo na classe base, deixando alguns passos para as subclasses implementarem.

O método `export()` é o **Template Method**. A ordem não muda:

```fluxo
fetchData
transform
format
upload
```

Cada arquivo tem um papel no pattern:

- **Classe base:** `report.exporter.ts`
- **Subclasses:** `csv.exporter.ts` e `pdf.exporter.ts`
- **Cliente:** `report.controller.ts`
- **Módulo:** `report.module.ts`

```ts report.exporter.ts
export abstract class ReportExporter {
  async export(): Promise<string> {
    const data = await this.fetchData();
    const transformed = this.transform(data);
    const file = this.format(transformed);

    await this.upload(file);

    return file;
  }

  protected async fetchData(): Promise<string[]> {
    return ['produto,valor', 'Notebook,5000', 'Mouse,200'];
  }

  protected abstract transform(data: string[]): string[];
  protected abstract format(data: string[]): string;

  protected async upload(file: string): Promise<void> {
    console.log('Arquivo enviado:', file);
  }
}
```

```ts csv.exporter.ts
import { Injectable } from '@nestjs/common';
import { ReportExporter } from './report.exporter';

@Injectable()
export class CsvExporter extends ReportExporter {
  protected transform(data: string[]): string[] {
    return data.map(line => line.toLowerCase());
  }

  protected format(data: string[]): string {
    return data.join('\n');
  }
}
```

```ts pdf.exporter.ts
import { Injectable } from '@nestjs/common';
import { ReportExporter } from './report.exporter';

@Injectable()
export class PdfExporter extends ReportExporter {
  protected transform(data: string[]): string[] {
    return data.map(line => `PDF: ${line}`);
  }

  protected format(data: string[]): string {
    return `Documento PDF\n${data.join('\n')}`;
  }
}
```

```ts report.controller.ts
import { Controller, Get } from '@nestjs/common';
import { CsvExporter } from './csv.exporter';
import { PdfExporter } from './pdf.exporter';

@Controller('reports')
export class ReportController {
  constructor(
    private readonly csvExporter: CsvExporter,
    private readonly pdfExporter: PdfExporter,
  ) {}

  @Get('csv')
  exportCsv(): Promise<string> {
    return this.csvExporter.export();
  }

  @Get('pdf')
  exportPdf(): Promise<string> {
    return this.pdfExporter.export();
  }
}
```

```ts report.module.ts
import { Module } from '@nestjs/common';
import { CsvExporter } from './csv.exporter';
import { PdfExporter } from './pdf.exporter';
import { ReportController } from './report.controller';

@Module({
  controllers: [ReportController],
  providers: [CsvExporter, PdfExporter],
})
export class ReportModule {}
```


> [!atencao] O TypeScript não tranca o esqueleto
>
> Ele não tem métodos `final`, como o Java. Uma subclasse ainda consegue sobrescrever o `export()` inteiro e mudar a ordem. Aqui, a proteção é um combinado do time: só os passos variáveis devem ser reescritos.

### A essência do Template Method

```ts
async export() {
  const data = await this.fetchData();
  const transformed = this.transform(data);
  const file = this.format(transformed);

  await this.upload(file);

  return file;
}
```

A classe base controla o fluxo. As subclasses apenas preenchem os passos variáveis, evitando que cada exportador invente uma ordem diferente e transforme quatro etapas simples em arqueologia de código.

## Animação de exemplo

```animacao
template-method
```
