> [!definicao]
>
> **RPO** (*Recovery Point Objective*) é **quanto dado** você aceita perder, medido em tempo. **RTO** (*Recovery Time Objective*) é **quanto tempo** você aceita ficar parado até voltar.

> [!analogia] O trabalho da faculdade
>
> O computador morre às 15h. A última cópia no pen drive é das 13h: você perdeu **duas horas** de texto. Isso é o RPO que você viveu. Até arrumar outro computador, passou **uma hora**. Isso é o RTO. São dois azares diferentes, com remédios diferentes.

```animacao
trabalho-da-faculdade-arq
```

## Os dois no relógio

```js desastre.mjs
const min = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
const texto = (m) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;

function desastre({ copias, caiu, passos }) {
  const ultima = copias.filter((c) => min(c) <= min(caiu)).at(-1);
  const parado = Object.values(passos).reduce((a, b) => a + b);
  console.log(`caiu às ${caiu}; última cópia às ${ultima}`);
  console.log(`  perdeu ${texto(min(caiu) - min(ultima))} de pedidos (compare com o RPO)`);
  console.log(`  parou por ${texto(parado)} (compare com o RTO)`);
  for (const [passo, m] of Object.entries(passos)) console.log(`    ${passo}: ${m} min`);
}
desastre({
  copias: ["00:00", "06:00", "12:00", "18:00"], caiu: "17:40",
  passos: { perceber: 15, "decidir restaurar": 25, "copiar o backup": 50, conferir: 20 },
});
```

O resultado:

```text saída
caiu às 17:40; última cópia às 12:00
  perdeu 5h40 de pedidos (compare com o RPO)
  parou por 1h50 (compare com o RTO)
    perceber: 15 min
    decidir restaurar: 25 min
    copiar o backup: 50 min
    conferir: 20 min
```

A cópia a cada 6 horas parecia boa. No pior azar, perde-se quase um turno inteiro.

E olhe os passos: **perceber e decidir** gastaram 40 minutos, sem computador nenhum trabalhando. Um alarme e um roteiro escrito diminuem o RTO de graça.

## Perguntar do jeito certo

"Quanto você aceita perder?" recebe sempre a mesma resposta: "nada". Leve a conta:

| Para perder no máximo | Você precisa de | Custo |
| --- | --- | --- |
| 24 horas | Uma cópia por noite | Baixo |
| 1 hora | Cópia de hora em hora | Baixo |
| Poucos minutos | Guardar o diário do banco sem parar | Médio |
| Segundos | Uma réplica sempre atualizada | Alto |
| Zero | Gravar em dois lugares antes de dizer "ok" | Alto, e tudo fica mais lento |

```ramos
Cada coisa com o seu número
Pedidos pagos -> RPO de segundos, RTO de minutos
Cardápio -> RPO de um dia, RTO de uma hora
Relatórios antigos -> RPO de um dia, RTO de dois dias
Sessões de quem está logado -> Pode perder tudo: a pessoa entra de novo
```

Um número só para a empresa inteira sai caro nos relatórios e barato demais nos pagamentos.

## Réplica não é backup

Alguém roda um `DELETE` sem filtro. A réplica, muito obediente, apaga tudo também, em **meio segundo**. Você precisa dos dois:

- **Réplica**: para quando a máquina morre.
- **Backup**: para quando alguém, ou o programa, estraga o dado.

E guarde uma cópia do backup em **outra conta**, com outra senha. Quem invade uma apaga as duas, se puder.

## O ensaio

**Restaurar de verdade, uma vez por mês**

```fluxo
Pegue o backup de ontem, sem escolher
Restaure em uma máquina vazia
Conte os pedidos e confira os últimos
Marque o tempo do início ao fim
Esse tempo é o seu RTO real; compare com o prometido
```

> [!sim] Escreva o roteiro para outra pessoa
>
> Peça a alguém que nunca fez para seguir o texto. Onde ela travar, falta uma linha.

> [!nao] "O backup está rodando"
>
> Rodar não é funcionar. Há histórias demais de cópias vazias há meses, com o aviso de sucesso todos os dias.

> [!atencao] Objetivo e realidade
>
> RPO e RTO são **metas**. O que você mede no ensaio é o fato. Se o fato é pior que a meta, ou se gasta mais, ou se muda a promessa. Veja [Backup e restore](/conceitos/backup-e-restore).
