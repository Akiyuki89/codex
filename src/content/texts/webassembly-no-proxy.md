> [!definicao]
>
> **WebAssembly** (ou Wasm) é um formato de programa que roda igual em qualquer lugar, dentro de uma caixa fechada. Nasceu no navegador. Aqui, quem executa é o **Envoy**, e a conversa entre o proxy e o módulo segue um acordo chamado **proxy-wasm**.

> [!analogia] A máquina de cápsulas
>
> A máquina aceita cápsula de **qualquer marca**, desde que tenha o formato certo. O café é feito **dentro** da cápsula fechada: se uma vier com defeito, você joga fora e põe outra, e a máquina não estraga. Trocar o sabor também não exige trocar a máquina.

```animacao
maquina-de-capsulas-istio
```

## Um módulo de verdade, em Rust

A tarefa: recusar o pedido sem o cabeçalho `x-protocolo` e carimbar toda resposta. O prefixo aceito vem da configuração.

```toml carimbo/Cargo.toml
[package]
name = "carimbo"
version = "0.1.0"
edition = "2024"

[lib]
crate-type = ["cdylib"]

[dependencies]
proxy-wasm = "0.2"
serde_json = "1"

[profile.release]
opt-level = "s"
lto = true
strip = true
panic = "abort"
```

O código tem uma peça que guarda a configuração e outra que cuida de cada pedido:

```rust carimbo/src/lib.rs
use proxy_wasm::traits::{Context, HttpContext, RootContext};
use proxy_wasm::types::{Action, ContextType};

proxy_wasm::main! {{
    proxy_wasm::set_root_context(|_| Box::new(Raiz { prefixo: String::new() }));
}}

struct Raiz { prefixo: String }

impl Context for Raiz {}

impl RootContext for Raiz {
    // chamado quando a configuração chega: guarde o que veio em pluginConfig
    fn on_configure(&mut self, _: usize) -> bool {
        let dados = self.get_plugin_configuration().unwrap_or_default();
        let config: serde_json::Value = serde_json::from_slice(&dados).unwrap_or_default();
        self.prefixo = config["prefixo"].as_str().unwrap_or_default().to_string();
        true
    }
    fn get_type(&self) -> Option<ContextType> { Some(ContextType::HttpContext) }
    fn create_http_context(&self, _: u32) -> Option<Box<dyn HttpContext>> {
        Some(Box::new(Pedido { prefixo: self.prefixo.clone() }))
    }
}

struct Pedido { prefixo: String }

impl Context for Pedido {}

impl HttpContext for Pedido {
    // um pedido chegou: sem protocolo, não passa
    fn on_http_request_headers(&mut self, _: usize, _: bool) -> Action {
        match self.get_http_request_header("x-protocolo") {
            Some(p) if p.starts_with(&self.prefixo) => Action::Continue,
            _ => {
                self.send_http_response(400, vec![], Some(b"falta o protocolo\n"));
                Action::Pause
            }
        }
    }
    // a resposta está saindo: ponha o carimbo
    fn on_http_response_headers(&mut self, _: usize, _: bool) -> Action {
        self.set_http_response_header("x-carimbo", Some("conferido"));
        Action::Continue
    }
}
```

Compile para o alvo do WebAssembly:

```bash
cd carimbo
rustup target add wasm32-wasip1
cargo build --release --target wasm32-wasip1
ls -lh target/wasm32-wasip1/release/carimbo.wasm | awk '{print $5, "carimbo.wasm"}'
```

```text saída
129K carimbo.wasm
```

## Entregue ao mesh

O caminho normal é guardar o arquivo no registro de imagens da empresa, ao lado das outras, e usar um endereço `oci://`. Para treinar, um servidor web dentro do cluster resolve:

```bash
kubectl create configmap modulos --from-file=carimbo.wasm
kubectl apply -f servidor.yaml
```

```yaml servidor.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: modulos }
spec:
  selector: { matchLabels: { app: modulos } }
  template:
    metadata: { labels: { app: modulos } }
    spec:
      containers:
        - name: web
          image: python:3-alpine
          command: [python3, -m, http.server, "8000", -d, /modulos]
          volumeMounts: [{ name: modulos, mountPath: /modulos }]
      volumes: [{ name: modulos, configMap: { name: modulos } }]
---
apiVersion: v1
kind: Service
metadata: { name: modulos }
spec: { selector: { app: modulos }, ports: [{ name: http, port: 80, targetPort: 8000 }] }
```

E a extensão, que diz de onde baixar e em quem usar:

```yaml carimbo.yaml
apiVersion: extensions.istio.io/v1alpha1
kind: TrafficExtension
metadata: { name: carimbo }
spec:
  selector: { matchLabels: { app: pedidos } }
  match: [{ mode: SERVER }]
  phase: AUTHN
  wasm:
    url: http://modulos.default.svc.cluster.local/carimbo.wasm
    # no registro: oci://registro.exemplo.com.br/extensoes/carimbo:1.0
    sha256: COLE_AQUI
    pluginConfig: { prefixo: "LOJA-" }
```

O `sha256` é a impressão digital do arquivo: se alguém trocar o módulo no caminho, o proxy recusa.

```bash
sed -i "s/COLE_AQUI/$(sha256sum carimbo.wasm | cut -d' ' -f1)/" carimbo.yaml
kubectl apply -f carimbo.yaml
kubectl exec deploy/site -- curl -s -w '%{http_code}\n' pedidos/get
kubectl exec deploy/site -- curl -si -H 'x-protocolo: LOJA-123' pedidos/get | grep -E 'HTTP|carimbo'
```

```text saída
trafficextension.extensions.istio.io/carimbo created
falta o protocolo
400
HTTP/1.1 200 OK
x-carimbo: conferido
```

Sem protocolo, `400`. Com ele, a resposta volta carimbada.

## E se o arquivo sumir?

Aponte para um arquivo que não existe:

```bash
kubectl patch trafficextension carimbo --type merge \
  -p '{"spec":{"wasm":{"url":"http://modulos.default.svc.cluster.local/sumiu.wasm","sha256":""}}}'
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' -H 'x-protocolo: LOJA-123' pedidos/get
```

```text saída
trafficextension.extensions.istio.io/carimbo patched
403
```

`403`. Sem o módulo, ninguém confere o protocolo, e o padrão é **barrar**. Repare que o pedido estava certo: quem falhou foi o download. O log do proxy de quem recebe conta o motivo, com `cannot fetch Wasm module` e o endereço.

```ramos
O módulo falhou. E agora?
FAIL_CLOSE, o padrão -> O pedido é barrado: bom para regra de segurança
FAIL_OPEN -> O pedido segue sem o módulo: bom para enfeite e medição
FAIL_RELOAD -> Tenta carregar o módulo de novo, e barra se não der
```

## O preço

Pela documentação do projeto, um módulo Wasm soma de 110 a 290 MB de memória ao proxy, contra uns 20 a 26 MB do Lua. Em trezentos sidecars isso pesa. No modo ambient, o módulo fica só no waypoint, e a conta é bem menor.

> [!nao] Versão fixa, sempre
>
> Um endereço `oci://` com a etiqueta `latest` pode trocar de conteúdo sem aviso, e em todos os proxies. Use uma etiqueta que não muda e o `sha256`.

> [!atencao] Cápsula fechada na máquina de qualquer um
>
> Escreva em Rust ou Go, compile para `.wasm`, guarde no registro e aponte com o TrafficExtension. Escolha com cuidado o que acontece quando o módulo falha.
