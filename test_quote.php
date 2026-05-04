<?php
$sym = 'OLAELEC.NS';
$url = 'https://query1.finance.yahoo.com/v7/finance/quote?symbols=' . $sym;

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL => $url,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 5,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122',
]);
$raw = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP Code: $code\n";
if ($code == 200) {
    $j = json_decode($raw, true);
    if(isset($j['quoteResponse']['result'][0])) {
        echo implode(', ', array_keys($j['quoteResponse']['result'][0]));
        $r = $j['quoteResponse']['result'][0];
        echo "\nPE: " . ($r['trailingPE'] ?? 'null') . "\n";
        echo "Market Cap: " . ($r['marketCap'] ?? 'null') . "\n";
        echo "EPS: " . ($r['epsTrailingTwelveMonths'] ?? 'null') . "\n";
        echo "Book Value: " . ($r['bookValue'] ?? 'null') . "\n";
        echo "Price to Book: " . ($r['priceToBook'] ?? 'null') . "\n";
    }
} else {
    echo $raw;
}
echo "\n";
