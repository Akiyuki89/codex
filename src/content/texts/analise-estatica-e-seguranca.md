> [!definicao]
>
> **Análise estática** examina o código **sem executá-lo**. **Security scanning** procura falhas conhecidas: no seu código, nas dependências, nos segredos e na imagem.

> [!analogia] O raio X da bagagem
>
> Ele não sabe se o passageiro é honesto. Só vê o que tem forma de problema.
>
> Pega muita coisa, em segundos, em toda mala. E, às vezes, apita para um guarda-chuva.

## Cinco lugares para olhar

| O quê | Procura | Ferramentas |
| --- | --- | --- |
| **Seu código** (SAST) | Injeção, criptografia fraca | Semgrep, CodeQL, [SonarQube](/conceitos/analise-com-sonarqube) |
| **Dependências** (SCA) | Falhas já publicadas | `npm audit`, OSV-Scanner, Dependabot |
| **Segredos** | Chaves no repositório | Gitleaks |
| **Imagem** | Pacotes do sistema com falha | Trivy |
| **Aplicação no ar** (DAST) | Cabeçalhos, rotas expostas | OWASP ZAP |

A maior parte do que roda em produção não foi você que escreveu:

```animacao
dependencia-da-dependencia
```

## Na prática

```bash
# Dependências de produção com falha alta ou crítica
npm audit --omit=dev --audit-level=high

# Segredos em todo o histórico do Git, e não só na versão atual
docker run --rm -v "$PWD:/repo" zricethezav/gitleaks git /repo --redact

# Padrões perigosos no código: as regras prontas e as suas
docker run --rm -v "$PWD:/src" semgrep/semgrep \
  semgrep scan --config p/typescript --config semgrep.yml --error

# A imagem que vai para o ar
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy \
  image --severity HIGH,CRITICAL --ignore-unfixed orders-api:1.4.2
```

> [!atencao] Achou um segredo?
>
> **Troque a chave agora.** Apagar do código não resolve: ela está no histórico e, talvez, em um clone. Só depois investigue quem a usou.

## Teste a ferramenta antes de confiar

Há uma injeção de SQL bem visível aqui:

```ts reports.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller('reports')
export class ReportsController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  unsafe(@Query('status') status: string) {
    // O texto do usuário entra no SQL
    return this.dataSource.query(`SELECT * FROM orders WHERE status = '${status}'`);
  }

  @Get('safe')
  safe(@Query('status') status: string) {
    return this.dataSource.query('SELECT * FROM orders WHERE status = $1', [status]);
  }
}
```

Rodei seis pacotes de regras gratuitos do Semgrep nesse arquivo, inclusive o de injeção de SQL. **Nenhum** acusou nada: eles não sabem que o `query` do TypeORM recebe SQL. Uma regra sua, de poucas linhas, acusa:

```yaml semgrep.yml
rules:
  - id: sql-com-interpolacao
    languages: [typescript]
    severity: ERROR
    message: Passe o valor como parâmetro ($1), e não dentro do texto do SQL
    pattern: $DB.query(`...${$VALUE}...`, ...)
```

> [!dominio] A lição
>
> “O scan passou” quer dizer “não achou nada do que **sabe procurar**”. Plante uma falha conhecida e veja se ela aparece. Se não aparecer, escreva a regra.

E há o que **nenhum** scan encontra: a rota que devolve o pedido de outra empresa. O código está perfeito. Só a regra está errada, e isso é papel dos [testes](/conceitos/testes-e2e) e da revisão.

## Lidando com os alertas

Nem todo alerta é um problema seu. Pergunte, nesta ordem:

```ramos
Esse código roda em produção?
Não, só em desenvolvimento: baixa prioridade
Sim, mas a entrada não vem de fora: planeje
Sim, e a entrada é do usuário: corrija hoje
```

Ignorar é uma decisão legítima, desde que tenha **motivo e data para rever**. Guarde no repositório, onde passa por revisão.

## Dependências com menos susto

- **Atualize sempre, em passos pequenos.** Um salto de três anos é um projeto.
- **Use `npm ci`** no CI. Ele respeita o lockfile, sem surpresa.
- **Espere alguns dias** antes de adotar uma versão recém-lançada. Pacotes invadidos costumam ser descobertos rápido.
- **Desconfie dos scripts de instalação.** Eles executam código na sua máquina e no CI.
- **Precisa mesmo dela?** Dez linhas suas podem valer mais que um pacote com 40 dependências.

## Erros comuns

### 1. Ligar tudo bloqueando

No primeiro dia, 200 alertas, e ninguém consegue publicar nada. Bloqueie só o que é **novo**, e reduza o antigo aos poucos.

### 2. `npm audit fix --force`

Ele pode trocar versões principais e quebrar a aplicação. Leia antes.

### 3. Relatório que ninguém lê

Sem dono e sem prazo, o scan só prova que vocês sabiam.

---

> [!dominio] Critério de domínio
>
> Crie uma estratégia de testes que detecte estes quatro defeitos, **sem** transformar tudo em E2E lento:
>
> - uma regra de domínio quebrada;
> - um N+1 novo;
> - um contrato que mudou;
> - uma rota sem autorização.
>
> Para provar, estrague cada um de propósito. O teste certo precisa ficar vermelho, e só ele.
