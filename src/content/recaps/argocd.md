## gitops
- O Git descreve como o ambiente deve estar, e um agente mantém o cluster igual.
- Não corrija direto no cluster: mude no Git.
- Segredo não vai em texto puro para o repositório, e reverter o manifesto não desfaz uma migração de banco.

## sincronizacao-no-argo-cd
- Um `Application` liga uma pasta do Git a um namespace do cluster. Sincronizar é aplicar a diferença.
- `prune` apaga o que saiu do Git, e `selfHeal` desfaz mudanças manuais. Os dois vêm desligados.
- Sincronizado não quer dizer saudável. Olhe os dois estados.
