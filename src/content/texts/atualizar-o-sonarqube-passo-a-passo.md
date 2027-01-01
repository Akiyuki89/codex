> [!definicao]
>
> Com Docker, atualizar é **trocar o número da imagem** e recriar o contêiner. O servidor novo percebe que o banco é de uma versão anterior, **para** e espera você autorizar a mudança do banco.

> [!analogia] O cofre novo
>
> Chegou o cofre novo. O gerente não despeja o conteúdo do velho no meio da noite: o cofre novo fica **aberto e vazio**, e mostra um bilhete, "posso receber?". Só quando alguém **assina** é que tudo passa de um para o outro. E as gavetas mudam de formato: voltar para o cofre antigo já não é só carregar de volta.

```animacao
cofre-novo-sonar
```

## Os passos

**Uma atualização inteira**

```fluxo
Backup do banco, e conferir o tamanho
Parar de receber análises
Trocar a versão no arquivo e recriar
Abrir /setup e autorizar a migração
Esperar e acompanhar o log
Conferir: versão, projetos, uma análise
```

## Na prática

Subimos uma versão anterior com alguns projetos e a atualizamos. O antes:

```text antes
versão: 26.11.0.134175
estado: UP
projetos: 3
```

O arquivo muda em uma linha:

```diff compose.yaml
-    image: sonarqube:26.11.0.134175-community
+    image: sonarqube:26.12.0.136340-community
```

```bash
docker compose exec -T banco pg_dump -U sonar -Fc sonar > antes-da-troca.dump
docker compose pull sonarqube
docker compose up -d sonarqube
curl -s "$SONAR/api/system/status" | jq -r .status
```

```text o servidor novo esperando a assinatura
DB_MIGRATION_NEEDED
```

`DB_MIGRATION_NEEDED` é o bilhete. Abra `http://localhost:9000/setup` e clique em **Update Database**, ou peça pela API:

```bash
curl -s -X POST "$SONAR/api/system/migrate_db" | jq -r .state
until [ "$(curl -s "$SONAR/api/system/status" | jq -r .status)" = UP ]; do sleep 3; done
curl -s "$SONAR/api/server/version"
```

```text depois
migração: MIGRATION_RUNNING
estado: UP
versão: 26.12.0.136340
projetos: 3
```

## Confira antes de avisar que acabou

| Confira | Como |
| --- | --- |
| A versão | Rodapé da página |
| O número de projetos | Igual ao de antes |
| Um projeto conhecido | O histórico continua lá |
| Uma análise nova | Rode uma, e veja o resultado aparecer |
| Os plugins | Administration, Marketplace, aba dos instalados |
| O log | Sem `ERROR` depois da subida |

> [!sim] Atualização forçada sem backup
>
> O botão da página `/setup` muda o banco na hora. Depois do clique, a versão antiga **não abre** mais esse banco. Sem o arquivo do primeiro passo, não há volta.

```ramos
Parou no meio
Fica em DB_MIGRATION_RUNNING -> É demorado em banco grande: acompanhe o log
Foi para DB_MIGRATION_FAILED -> Leia web.log, e restaure o backup antes de tentar de novo
Nem chega na página -> Veja es.log: costuma ser memória ou vm.max_map_count
Subiu, e a busca está vazia -> O índice está sendo refeito: espere
```

> [!atencao] Só com assinatura
>
> O cofre novo espera o seu aceite para receber tudo. Antes de assinar, tenha a cópia na mão.
