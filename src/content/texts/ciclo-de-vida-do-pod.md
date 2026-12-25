```animacao
vida-do-pod
```

| Fase | Quer dizer |
| --- | --- |
| **Pending** | Aceito, mas ainda não começou: falta node, imagem ou volume |
| **Running** | Já está em um node, e ao menos um container rodou |
| **Succeeded** | Todos terminaram bem, e não voltam |
| **Failed** | Todos terminaram, e algum falhou |
| **Unknown** | O node parou de responder |

> [!dominio]
>
> **Running** é "a luz está acesa". **Ready** é "a loja está aberta". Na coluna `READY`, `0/1` com `Running` quer dizer luz acesa e porta trancada.

## Quando o container morre

O `restartPolicy` do pod decide:

- **Always:** volta sempre. É o padrão, e o único que o Deployment aceita.
- **OnFailure:** volta só se deu erro. Bom para tarefas.
- **Never:** não volta.

Entre uma tentativa e outra, a espera cresce: 10 s, 20 s, 40 s, até **5 minutos**. É isso que o `CrashLoopBackOff` mostra. Depois de 10 minutos rodando bem, a contagem zera.

> [!analogia]
>
> É quem liga para um número ocupado: tenta já, depois de um pouco, depois de mais um pouco. Não adianta discar cem vezes por minuto.

## Reiniciar não é recriar

| | Container reiniciado | Pod recriado |
| --- | --- | --- |
| **Quem faz** | O kubelet | O Deployment |
| **Nome e IP** | Os mesmos | Novos |
| **Máquina** | A mesma | Pode ser outra |
| **`emptyDir`** | Continua | Perdido |
| **Aparece em** | `RESTARTS` | `AGE` recomeça |
