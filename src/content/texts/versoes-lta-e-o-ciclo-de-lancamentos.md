> [!definicao]
>
> **LTA** (*Long-Term Active*) é a versão que recebe correções por mais tempo, para quem não quer atualizar a cada dois meses. Ela existe só nas edições **pagas**. A **Community Build** sai todo mês, e só a mais nova recebe correção.

> [!analogia] O iogurte e o enlatado
>
> O **iogurte** chega fresco toda semana, e você consome logo. O **enlatado** dura um ano na prateleira, porque foi feito para isso. Guardar iogurte por um ano não o transforma em enlatado. Quem usa a gratuita e a deixa parada dois anos está guardando **iogurte**.

```animacao
iogurte-e-enlatado-sonar
```

## Leia o número

| Versão | Produto | Significa |
| --- | --- | --- |
| `26.12` | Community Build | Dezembro de 2026 |
| `2026.6` | Server, pago | A sexta versão de 2026 |
| `2026.5` LTA | Server, pago | A de longo prazo daquele ano |
| `9.9`, `10.7` | Os antigos | Antes da mudança, no fim de 2024 |

Até 2024 o nome era **LTS**. É a mesma ideia, e muitos textos ainda usam a sigla antiga.

## Qual é a sua?

```bash
curl -s "$SONAR/api/server/version"
```

```text saída
26.12.0.136340
```

Essa chamada não pede token. Também aparece no rodapé das páginas.

## Ficar parado custa

| Parado há | O que acontece |
| --- | --- |
| Um mês | Nada |
| Seis meses | Regras novas e correções que você não tem |
| Um ano | Falhas de segurança públicas, com a sua versão na lista |
| Três anos | A atualização passa por várias versões no meio do caminho |

Um exemplo recente: a documentação da Community Build pede que quem está na **26.10 ou antes** atualize, por causa de um aviso de segurança.

```ramos
De quanto em quanto tempo atualizar?
Community Build, em rede fechada -> Todo mês, ou a cada dois
Community Build, alcançável pela internet -> Todo mês, sem falta
Server, time pequeno -> De LTA em LTA, mais as correções dela
Server, quer os recursos novos -> A cada versão
```

> [!nao] Novo não quer dizer instável
>
> Na gratuita não há versão "mais segura" para esperar. A mais nova **é** a que tem as correções. O que dá segurança é o ensaio antes, e não o atraso.

> [!atencao] Iogurte se toma fresco
>
> A gratuita é feita para andar. Quem quer prateleira longa compra o enlatado, que é a LTA.
