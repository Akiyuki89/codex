> [!definicao]
>
> O **Azure CDN** clássico e o **Front Door (classic)** estão sendo desligados. O destino dos dois é o [Front Door](/conceitos/azure-front-door) **Standard ou Premium**.

## As datas

| Produto | Situação |
| --- | --- |
| Azure CDN da **Akamai** | Desligado em 2023 |
| Azure CDN da **Edgio** (antigo Verizon) | Desligado em janeiro de 2025 |
| **Front Door (classic)** | Acaba em **31 de março de 2027** |
| Azure CDN **da Microsoft** (classic) | Acaba em **30 de setembro de 2027** |

> [!atencao] Já está parcialmente parado
>
> Os clássicos não criam perfis novos, não aceitam domínios novos e **não emitem mais certificados gerenciados**. Se o seu certificado vencer, o site quebra **antes** da data final.

> [!analogia] Mudança de casa
>
> Você não entrega a chave da antiga no dia em que assina a nova. Leva as coisas, testa o chuveiro, avisa o correio e **só então** devolve.

## O caminho

```fluxo
Listar os perfis antigos e os domínios
Criar o Front Door com as mesmas regras
Testar no endereço azurefd.net
Baixar o TTL do DNS para 60 segundos e esperar um dia
Trocar o CNAME e acompanhar
Apagar o antigo depois de uma semana
```

```bash
az extension add --name cdn
az cdn profile list --query "[].{nome:name, modelo:sku.name, grupo:resourceGroup}" --output table
```

Os modelos `Standard_Microsoft` e `Classic_AzureFrontDoor` precisam mudar.

O portal tem um botão **Migrate**, que cria o perfil novo com as regras atuais e troca tudo de uma vez. Ele é prático para casos simples. Para sites importantes, refaça no Terraform e troque pelo DNS: você controla a hora e sabe voltar.

## O que conferir depois

- [ ] Certificado emitido **antes** de mudar o DNS
- [ ] Regras de redirecionamento com o mesmo resultado
- [ ] Cache funcionando (`x-cache: TCP_HIT`)
- [ ] Registro do cliente no log: o cabeçalho com o IP é o mesmo?
- [ ] WAF em modo de detecção na primeira semana
