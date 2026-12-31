> [!definicao]
>
> A **escala automática** muda o tamanho do cluster conforme o uso do processador e da memória, trocando uma máquina por vez, sem parar o banco.

> [!analogia] Mesa que abre
>
> Chegaram mais dois, você puxa a aba. Leva um minuto, e ninguém se levanta. Mas, se entrarem **quarenta de uma vez**, não há aba que resolva. Para casamento, reserva-se o salão **antes**.

```animacao
mesa-que-abre-mongodb
```

## Quando ele sobe

As regras da documentação, em dezembro de 2026, para o M30 em diante:

| Processador ou memória | Por quanto tempo |
| --- | --- |
| Acima de 90% | 10 minutos |
| Acima de 75% | 1 hora |

M10 e M20 têm regras próprias, porque o processador deles é por crédito. Há também uma escala **preditiva**: se todo dia às 9h aperta, ele sobe um pouco antes.

## Quando ele desce

Só depois de um bom tempo com folga, e um degrau por vez. É de propósito: subir e descer a cada hora deixaria a memória sempre fria.

## Ligar

Em *Edit configuration → Auto-scale*, escolha:

- **mínimo**: o que aguenta um dia comum;
- **máximo**: o que você aceita pagar. É o seu teto;
- **disco**: ele aumenta quando passa de uns 90%.

```ramos
Dá para confiar nele?
Cresço um pouco por mês -> Sim, é perfeito
Pico previsível: Black Friday, matrícula -> Suba à mão na véspera, e desça depois
Pico em segundos: apareceu na TV -> Não dá tempo. Cache, fila e folga
Consulta sem índice comendo processador -> Vai escalar, e você vai pagar pelo índice que falta
```

A última linha é a armadilha. A escala automática **esconde** o problema e o transforma em fatura.

## O que o usuário sente

Na troca de cada máquina, há uma eleição de alguns segundos. O driver repete as gravações sozinho, com `retryWrites` ligado, que é o padrão. As conexões caem e voltam.

> [!nao] O disco não volta
>
> Se um erro encheu 500 GB de log, o disco cresceu e continua grande depois de você apagar. Diminuir é uma operação à parte. Ponha um alerta em 70%.

> [!atencao] Aviso de escala
>
> Crie um alerta para cada mudança de tamanho. Uma por mês é crescimento. Três em um dia é uma consulta ruim que entrou com a última versão.
