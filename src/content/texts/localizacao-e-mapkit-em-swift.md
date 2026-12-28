> [!definicao]
>
> **Core Location** diz **onde** o aparelho está, juntando satélite, Wi-Fi e antenas. **MapKit** mostra o mapa, busca lugares e troca endereços por coordenadas. Uma **coordenada** são dois números: latitude e longitude.

> [!analogia] Dizer a cidade, a rua ou o número
>
> Um desconhecido pergunta onde você mora. Para falar do tempo, basta **a cidade**. O entregador precisa da **rua e do número**. Ninguém entrega o endereço completo para conversar sobre a chuva. E, quando o pacote chega, a conversa **acaba**: o entregador não passa o resto do dia na sua calçada.

```animacao
cidade-rua-numero-sw
```

## Onde a pessoa está

```swift Onde.swift
import CoreLocation

func ondeEstou() async throws -> CLLocation? {
    let sessao = CLServiceSession(authorization: .whenInUse)
    defer { sessao.invalidate() }

    for try await atualizacao in CLLocationUpdate.liveUpdates() {
        if atualizacao.authorizationDenied { return nil }
        if let lugar = atualizacao.location, lugar.horizontalAccuracy < 100 {
            return lugar
        }
    }
    return nil
}
```

- **`CLServiceSession`** (iOS 18) declara o que você precisa, e o sistema cuida de fazer a [pergunta](/conceitos/permissoes-e-privacidade-em-swift).
- **`liveUpdates()`** é uma [sequência assíncrona](/conceitos/asyncsequence-em-swift). Cada item traz a localização **ou** o motivo de ela não vir.
- **`horizontalAccuracy`** é o raio do erro, em metros. Os primeiros valores costumam ser ruins. Espere um que sirva.
- **O `return` encerra a escuta.** Sair do laço desliga o que não precisa mais ficar ligado.

O texto do motivo é `NSLocationWhenInUseUsageDescription`. A pessoa pode liberar só a posição **aproximada**, uma região de alguns quilômetros. Para a previsão do tempo, é mais que suficiente.

## Quanta precisão?

| Para | Peça |
| --- | --- |
| Previsão do tempo | Aproximada |
| Hortos perto daqui | Aproximada, ou 100 metros |
| Marcar o canteiro no mapa | A melhor, por alguns segundos |
| Registrar uma caminhada | A melhor, durante a caminhada |

## Distância

`CLLocation` tem `distance(from:)`, que considera a curva da Terra. A fórmula mais conhecida para isso é a de haversine:

```swift main.swift
import Foundation

struct Lugar { let nome: String; let latitude: Double; let longitude: Double }

func metros(_ a: Lugar, _ b: Lugar) -> Double {
    let raio = 6_371_000.0
    let rad = Double.pi / 180
    let dLat = (b.latitude - a.latitude) * rad
    let dLon = (b.longitude - a.longitude) * rad
    let h = pow(sin(dLat / 2), 2)
        + cos(a.latitude * rad) * cos(b.latitude * rad) * pow(sin(dLon / 2), 2)
    return 2 * raio * asin(sqrt(h))
}

let casa = Lugar(nome: "casa", latitude: -23.5614, longitude: -46.6559)
let hortos = [
    Lugar(nome: "Horto do Parque", latitude: -23.5874, longitude: -46.6576),
    Lugar(nome: "Viveiro da Praça", latitude: -23.5550, longitude: -46.6610),
]
for horto in hortos.sorted(by: { metros(casa, $0) < metros(casa, $1) }) {
    print(horto.nome, Int((metros(casa, horto) / 100).rounded()) * 100, "m")
}
```

```text
Viveiro da Praça 900 m
Horto do Parque 2900 m
```

Mostrar “900 m” é mais honesto que “879,4 m”. A sua posição já tem um erro de dezenas de metros.

## O mapa

```swift MapaDaHorta.swift
import MapKit
import SwiftUI

struct MapaDaHorta: View {
    let canteiros: [Canteiro]
    @State private var camera: MapCameraPosition = .automatic
    @State private var escolhido: Canteiro.ID?

    var body: some View {
        Map(position: $camera, selection: $escolhido) {
            ForEach(canteiros) { canteiro in
                Marker(canteiro.nome, systemImage: "leaf", coordinate: canteiro.lugar)
                    .tint(.green)
                    .tag(canteiro.id)
                MapCircle(center: canteiro.lugar, radius: 30)
                    .foregroundStyle(.green.opacity(0.2))
            }
            UserAnnotation()
        }
        .mapControls {
            MapUserLocationButton()
            MapCompass()
        }
    }
}
```

`.automatic` enquadra tudo o que está no mapa. **`Marker`** é o balão pronto. Quando quiser a sua própria view no lugar, use **`Annotation`**.

## Endereço em coordenada, e o contrário

```swift Enderecos.swift
import MapKit

func achar(_ endereco: String) async throws -> CLLocationCoordinate2D? {
    guard let pedido = MKGeocodingRequest(addressString: endereco) else { return nil }
    return try await pedido.mapItems.first?.location.coordinate
}

func hortosPerto(de lugar: CLLocationCoordinate2D) async throws -> [MKMapItem] {
    let regiao = MKCoordinateRegion(center: lugar,
                                    latitudinalMeters: 3000, longitudinalMeters: 3000)
    let pedido = MKLocalSearch.Request(naturalLanguageQuery: "loja de plantas", region: regiao)
    return try await MKLocalSearch(request: pedido).start().mapItems
}
```

`MKGeocodingRequest` e `MKReverseGeocodingRequest` são do **iOS 26**. O `CLGeocoder`, que aparece em quase todo tutorial, está obsoleto desde essa versão. Se o aplicativo aceita iOS 18, ele ainda funciona lá.

Os dois pedidos vão pela internet e têm limite de uso. Guarde a resposta. O endereço de um canteiro não muda a cada abertura da tela.

## Com o aplicativo fora da tela

Acompanhar uma caminhada com a tela apagada exige o modo de segundo plano **Location updates** e uma **`CLBackgroundActivitySession`**, que mostra um indicador para a pessoa saber. Para “avisar ao chegar no horto”, não acompanhe nada: o **`CLMonitor`** vigia até **20 regiões** e acorda o aplicativo quando ela entra ou sai.

> [!sim] Diga quando a posição é velha
>
> Cada `CLLocation` tem `timestamp`. O sistema pode entregar primeiro uma posição guardada, de minutos atrás. Confira a idade antes de marcar o canteiro no lugar errado.

> [!nao] Não peça “Sempre” de saída
>
> A permissão de localização o tempo todo é a que mais assusta, e a loja quer saber o motivo. Quase tudo se resolve com “Durante o uso”.

> [!atencao] Latitude vem primeiro, menos quando não vem
>
> A Apple usa latitude, longitude. O formato GeoJSON, comum em servidores, usa **longitude, latitude**. Trocadas, a sua horta de São Paulo aparece no meio do oceano Atlântico. Se o ponto cai na água, desconfie da ordem.
