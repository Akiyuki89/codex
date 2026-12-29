> [!definicao]
>
> **Publicação sem parada** troca a versão do sistema sem que nenhuma visita receba erro. A troca é **atômica** quando acontece de uma vez: antes é tudo velho, depois é tudo novo, sem meio-termo.

> [!analogia] A troca de cenário
>
> No teatro, o segundo cenário fica pronto **atrás da cortina**, montado e testado. No escuro, o palco gira, e em dois segundos é outra sala. Trocar os móveis um por um com a plateia olhando também funciona, até alguém sentar na cadeira que acabou de sair.

```animacao
troca-de-cenario-php
```

## O jeito que quebra

Copiar os arquivos novos por cima dos velhos, com FTP ou `rsync`. A cópia leva tempo, e durante ela **existem as duas versões misturadas**. Na versão 2, o método `texto()` passou a se chamar `montar()`, e a cópia dos dois arquivos levou meio segundo, com clientes visitando:

```text saída
resposta 200: 411 visitas
resposta 500: 102 visitas
```

Os erros 500 são clientes reais, naquele meio segundo. Um projeto de verdade tem milhares de arquivos, e a cópia leva bem mais.

## Troca por atalho

Cada versão ganha uma pasta própria, montada com calma. Um **atalho**, o *link simbólico*, aponta para a que está valendo:

```arvore
/var/www/loja
  versoes
    2026-12-28_1
    2026-12-29_1
  compartilhado
    .env
    storage
  atual -> versoes/2026-12-28_1
```

```bash
ln -sfn versoes/2026-12-29_1 proximo    # prepara o atalho novo
mv -T proximo atual                     # troca de uma vez só
sudo systemctl reload php8.6-fpm        # renova os trabalhadores
```

O `mv` de um atalho é uma operação única do sistema: não há instante em que `atual` não exista. O mesmo teste, com clientes visitando sem parar:

```text saída
resposta 200: 445 visitas
no ar: versão 2
```

Nenhum erro, inclusive durante o `reload` do FPM, que troca os processos **sem derrubar** as conexões à espera.

Um detalhe faz isso funcionar: no Nginx, use `$realpath_root` no `SCRIPT_FILENAME`. Ele resolve o atalho e entrega ao PHP o caminho real, como `versoes/2/public`. Para o OPcache, são arquivos diferentes, e a versão antiga guardada não atrapalha.

## O que fica de fora da versão

- **`.env`** e **`storage`** ficam em `compartilhado`, ligados por atalho em cada versão. Senão, os arquivos dos clientes somem a cada publicação.
- **Sessões**, no Redis ou no banco.

## Voltar atrás

```bash
ln -sfn versoes/2026-12-28_1 proximo && mv -T proximo atual
sudo systemctl reload php8.6-fpm
```

Um segundo. Guarde as cinco últimas versões e apague as mais velhas. Treine a volta em um dia calmo: ela só vale se alguém já fez.

## O roteiro completo

**Uma publicação**

```fluxo
Montar | pasta nova, com vendor
Aquecer | cache de rotas e configuração
Migrar | banco compatível com as duas
Trocar | o atalho
Recarregar | FPM e filas
Conferir | a página de saúde
```

A conferência é automática: pedir `/saude` e duas páginas importantes. Falhou? O script volta o atalho sozinho.

## Quem faz isso por você

O **Deployer** é uma ferramenta em PHP que segue esse roteiro, com receitas para Laravel e Symfony. O Laravel Forge e o Envoyer oferecem como serviço. Com contêineres, a ideia é a mesma: a imagem nova sobe ao lado, passa no teste de saúde, e o tráfego muda de lado.

## Visitas no meio da troca

Alguém abriu a página na versão 1 e clicou quando já havia a 2. O formulário antigo chega ao código novo. Aceite os dois formatos por uma publicação, e mantenha os arquivos de CSS e JavaScript **antigos** disponíveis por um tempo, com a versão no nome.

> [!nao] Publique pequeno e sempre
>
> Cinco publicações de dez linhas assustam menos que uma de cinco mil. Quando algo quebra, a lista de suspeitos é curta, e voltar não desfaz o trabalho de um mês.

> [!atencao] O que fica
>
> Monte ao lado, troque o atalho de uma vez, recarregue o FPM e confira. Voltar é trocar o atalho de novo, desde que o banco aceite.
