Em um servidor não há VS Code. Saber editar um arquivo no terminal é parte do trabalho.

## nano — o mais simples

Abre pronto para digitar, e os atalhos ficam no rodapé. O `^` significa `Ctrl`.

- **`Ctrl + O`:** salva. Confirme com Enter.
- **`Ctrl + X`:** sai.
- **`Ctrl + W`:** procura.
- **`Ctrl + K`:** recorta a linha.
- **`Ctrl + U`:** cola.

## vim — o que está em todo lugar

O vim, ou o `vi`, existe em quase qualquer servidor. A diferença é que ele tem **modos**.

- **Normal:** é onde ele abre. As teclas são comandos, e não texto.
- **Inserção:** aqui você digita. Entre com `i` e saia com `Esc`.
- **Comando:** começa com `:`. Serve para salvar, sair e substituir.

```fluxo
vim app.conf: abre no modo normal
i: entra no modo de inserção
Digite o que precisa
Esc: volta ao modo normal
:wq: salva e sai
```

> [!sim] Preso no vim?
>
> Aperte `Esc` e digite `:q!` seguido de Enter. Ele sai sem salvar nada.

Com estes comandos do modo normal você já trabalha bem:

- **`dd`:** apaga a linha.
- **`yy` e `p`:** copia a linha e cola.
- **`u`:** desfaz. `Ctrl + R` refaz.
- **`gg` e `G`:** vai ao início e ao fim.
- **`/texto`:** procura. `n` vai para o próximo.
- **`:42`:** vai para a linha 42.
- **`:%s/a/b/g`:** troca todos os "a" por "b".

## Editar arquivos do sistema

```bash
sudoedit /etc/nginx/nginx.conf
```

O `sudoedit` abre uma cópia no seu editor e só grava como root quando você salva. É melhor do que rodar o editor inteiro como root.

> [!atencao] Valide antes de recarregar
>
> Um erro de digitação pode derrubar o serviço. Muitos programas testam o arquivo antes: `nginx -t`, `sshd -t` e `visudo -c`.
