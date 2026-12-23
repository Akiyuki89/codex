## Definição

> [!definicao]
>
> **DevSecOps** inclui a **segurança em todas as etapas** do desenvolvimento, em vez de deixá-la para uma revisão no final.

## Como funciona

| Etapa | Cuidado |
| --- | --- |
| Planejar | Pensar em como o sistema poderia ser atacado |
| Programar | Revisar o código e não guardar senhas nele |
| Construir | Verificar as bibliotecas usadas |
| Publicar | Conferir a configuração da infraestrutura |
| Operar | Monitorar e responder a ataques |

## Exemplo

Uma pessoa adiciona uma biblioteca com falha conhecida. O pipeline detecta, bloqueia a publicação e sugere a versão corrigida. O problema é resolvido em minutos, e não meses depois.

## Quando usar

> [!sim] Use quando
>
> As falhas de segurança só aparecem perto do lançamento.

> [!nao] Erro comum
>
> Ligar dezenas de alertas de uma vez. Com muito alarme falso, o time passa a ignorar todos.
