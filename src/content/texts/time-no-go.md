> [!definicao]
>
> O pacote **`time`** tem dois tipos centrais. **`time.Time`** é um **ponto** no tempo, como “27/12, 8h”. **`time.Duration`** é um **pedaço** de tempo, como “90 minutos”.

> [!analogia] O mapa e a régua
>
> No mapa, um alfinete marca **onde** você está: é o `Time`. Com a régua, você mede **quanto falta** até o outro alfinete: é a `Duration`. Alfinete mais régua dá outro alfinete. Somar dois alfinetes não faz sentido, e o Go não deixa.

```animacao
alfinete-e-regua-go
```

## Pontos e pedaços

```go
abre := time.Date(2026, time.December, 27, 8, 0, 0, 0, time.UTC)
fecha := abre.Add(9*time.Hour + 30*time.Minute)

fmt.Println(fecha.Sub(abre))
fmt.Println(fecha.After(abre), abre.Weekday())
fmt.Println(abre.AddDate(0, 1, 0).Format("02/01/2006"))
```

```text
9h30m0s
true Sunday
27/01/2027
```

Para agora, `time.Now()`. Para saber quanto passou, `time.Since(inicio)`.

> [!nao] time.Sleep(5)
>
> São cinco **nanossegundos**. Toda duração precisa da unidade: `5 * time.Second`.

## O formato que assusta

Em vez de `dd/mm/aaaa`, o Go pede uma **data de exemplo**. E é sempre a mesma: **2 de janeiro de 2006, 15h04min05s**.

```go
t := time.Date(2026, 12, 27, 18, 30, 0, 0, time.UTC)

fmt.Println(t.Format("02/01/2006 15:04"))
fmt.Println(t.Format("2006-01-02"))
fmt.Println(t.Format(time.RFC3339))
```

```text
27/12/2026 18:30
2026-12-27
2026-12-27T18:30:00Z
```

O truque para decorar é a ordem americana: mês **1**, dia **2**, hora **3** da tarde, minuto **4**, segundo **5**, ano **6**.

| Quero | Escrevo |
| --- | --- |
| Dia, mês, ano | `02`, `01`, `2006` |
| Hora (24h), minuto, segundo | `15`, `04`, `05` |
| Nome do mês e do dia, em inglês | `January`, `Monday` |

## Do texto para a data

```go
t, err := time.Parse("02/01/2006", "31/12/2026")
fmt.Println(t.Format(time.DateOnly), err)

_, err = time.Parse("02/01/2006", "31/02/2026")
fmt.Println(err)
```

```text
2026-12-31 <nil>
parsing time "31/02/2026": day out of range
```

O molde é o mesmo. O 31 de fevereiro foi recusado.

## Fusos

```go
recife, err := time.LoadLocation("America/Recife")
if err != nil {
	fmt.Println(err)
	return
}
utc := time.Date(2026, 12, 27, 2, 0, 0, 0, time.UTC)

fmt.Println(utc.In(recife).Format("02/01 15:04"))
fmt.Println(utc.Equal(utc.In(recife)))
```

```text
26/12 23:00
true
```

É o **mesmo instante**, escrito de dois jeitos. Em UTC, já é dia 27. Em Recife, ainda é dia 26.

> [!sim] Guarde em UTC, mostre no fuso da pessoa
>
> E compare com `Equal`, e não com `==`, que também olha o fuso e pode dizer “diferente” para o mesmo instante.

## Repetir a cada intervalo

```go
batida := time.NewTicker(10 * time.Millisecond)
defer batida.Stop()

n := 0
for range batida.C {
	n++
	fmt.Println("batida", n)
	if n == 3 {
		break
	}
}
```

```text
batida 1
batida 2
batida 3
```

Num serviço, combine o `batida.C` com o `ctx.Done()` num [select](/conceitos/select-no-go), para conseguir parar.

| Preciso | Use |
| --- | --- |
| Esperar uma vez | `time.Sleep` ou `time.After` |
| Fazer algo daqui a pouco | `time.AfterFunc` |
| Repetir | `time.NewTicker` |
| Prazo para uma operação | [context.WithTimeout](/conceitos/context-no-go) |

> [!atencao] O servidor sem fusos
>
> `LoadLocation` lê a lista de fusos do sistema. Uma [imagem de contêiner mínima](/conceitos/docker-minimo-para-go) pode não ter essa lista, e a chamada falha só em produção. Importe `_ "time/tzdata"`: os fusos vão dentro do executável.
