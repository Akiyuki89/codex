## infraestrutura-como-codigo
- Você declara o resultado, e a ferramenta cria servidores, redes e bancos.
- Leia o `plan` antes do `apply`: algumas mudanças destroem e recriam o recurso.
- Mudança feita à mão no painel só aparece no próximo plano.

## estado-do-terraform
- O estado liga cada recurso do código ao recurso real.
- Pode conter senhas: não vai para o Git. Guarde em um backend remoto, com trava e acesso restrito.
- Não edite o arquivo à mão. Use os comandos `terraform state`.
