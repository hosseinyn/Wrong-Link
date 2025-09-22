const link_input = document.getElementById("link-input");
const box = document.getElementById("alert-box");
const parent_box = document.getElementById("box");
let bad_score = 0;

chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
  const currentTab = tabs[0];
  const currentUrl = currentTab.url;
  link_input.value = currentUrl;
});


const isOnlyNumbers = (str) => {
  return /^[0-9]+$/.test(str);
}

const isEncoded = (uri) => {
  try {
    return uri !== decodeURIComponent(uri);
  } catch (e) {
      return true;
  }
}

const checkMalicious = () => {
    let link = link_input.value

    // First Step : checking ssl:
    if (link.includes("https://")) {
        box.innerHTML += `<h3 class="green-alert">SSL Detected ✅</h3>`
    } else {
        box.innerHTML += `<h3 class="red-alert">There Is No SSL In This Page ❌</h3>`
        bad_score += 1
    }

    // Second Step : checking for short link domains
    const urlShortenerDomains = [
    "bit.ly",
    "tinyurl.com",
    "is.gd",
    "t.co",
    "rebrand.ly",
    "bl.ink",
    "sh.st",
    "ow.ly",
    "adf.ly",
    "cutt.ly",
    "short.cm",
    "1url.com",
    "s.id",
    "gg.gg",
    "v.gd",
    "clk.im",
    "tiny.cc",
    "u.to",
    "lnkd.in",
    "rb.gy",
    "ouo.io",
    "t.ly",
    "virl.io",
    "zws.im"
    ];

    let isShort;
    urlShortenerDomains.forEach((shortDomain) => {
        if (link.includes(shortDomain)){
            isShort = true
            box.innerHTML += `<h3 class="red-alert">short link service detected : ${shortDomain}</h3>`
            bad_score += 1
        }

    
    });

    if (!isShort) {
            box.innerHTML += `<h3 class="green-alert">No Short Link Service Detected ✅</h3>`
        }

    // Third Step : checking for port forwarding services 
    const portForwardingDomains = [
    "ngrok.io",
    "loca.lt",
    "localtunnel.me",
    "trycloudflare.com",
    "serveo.net",
    "expose.sh",
    "pagekite.me",
    "fwd.wf",
    "telebit.io",
    "burpcollaborator.net",
    "hookbin.com",
    "webhook.site",
    "pipedream.net",
    "interact.sh"
    ];

    let isForwarded;
    portForwardingDomains.forEach((forwardedDomain) => {
        if (link.includes(forwardedDomain)){
            isForwarded = true
            box.innerHTML += `<h3 class="red-alert">port forwarding service detected : ${forwardedDomain}</h3>`
            bad_score += 1
        }

    });

    if (!isForwarded) {
        box.innerHTML += `<h3 class="green-alert">No Port Forwarding Service Detected ✅</h3>`
    }

    // Fourth Step : checking for redirects
    const redirectWords = [
        "redirect=",
        "next=",
        "dest=",
        "destination=",
        "page=",
        "redirection="
    ]

    redirectWords.forEach((redirectWord) => {
        if (link.includes(redirectWord)) {
            box.innerHTML += `<h3 class="red-alert">redirect detected : ${redirectWord} ⚠️</h3>`
            bad_score += 0.5
        }
    })

    // Fiveth Step : check for scamming keywords
    scammingKeyWords = [
        "free",
        "giftcard",
        "gift-card",
        "money",
        "redeem",
        "redeem-code",
        "bank",
        "support",
        "subscribe",
        "inifinite",
        "skin",
        "account",
        "exe",
        "apk",
        "login",
        "gift",
    ]

    scammingKeyWords.forEach((scamKeyWord) => {
        if (link.includes(scamKeyWord)) {
            box.innerHTML += `<h3 class="red-alert">dangerous key word detected : ${scamKeyWord} ⚠️</h3>`
            bad_score += 0.5
        }
    })

    // Sixth Step : check is url an IP?
    if (link.includes("https://")){
        let link_without_http = link.slice(0 , link.indexOf("https://"))

        if (isOnlyNumbers(link_without_http)){
            box.innerHTML += `<h3 class="red-alert">IP URL Detected !</h3>`
            bad_score += 1
        }
    }

    // Seventh Step : checking for many subdomains
    let dots_in_link = link.split(".").length - 1;

    if (dots_in_link > 3){
        box.innerHTML += `<h3 class="red-alert">Too many subdomains have been detected!</h3>`
        bad_score += 1
    }

    // Eighth Step : checking for encoded url
    if (isEncoded(link)){
        box.innerHTML += `<h3 class="red-alert">Encoded URL ⚠️</h3>`
        bad_score += 0.5
    } else {
        box.innerHTML += `<h3 class="green-alert">no encoded url ✅</h3>`
    }

    // Nineth Step : checking for length
    let link_lenght = link.length - 1
    
    if (link_lenght > 200){
        box.innerHTML += `<h3 class="red-alert">Excessive length detected!</h3>`
        bad_score += 1
    } else{
        box.innerHTML += `<h3 class="green-alert">URL length is good ✅</h3>`
    }

    // Tenth Step : checking for @ in url
    if (link.includes("@")){
        box.innerHTML += `<h3 class="red-alert">@ detected !!!! (redirect to malicious url)</h3>`
        bad_score += 1
    }

    // Eleventh Step : add a preview
    box.innerHTML += `<img src="https://image.thum.io/get/width/300/${link}" alt="Wait For Loading URL Screenshot" />`
    box.innerHTML += `<h2> URL Preview (please wait) 👆</h2>`

    parent_box.style.top = "70%";

    // Scores
    if (bad_score < 1.5){
        parent_box.style.border = "4px solid green";
        link_input.value = "Link Is Secure !"
        link_input.style.boxShadow = "rgba(232, 197, 24, 0.81) 0px 5px 15px"
    } 
    else if (bad_score < 5){
        parent_box.style.border = "4px solid orange";
        link_input.value = "Be Careful !"
        link_input.style.boxShadow = "rgba(232, 197, 24, 0.81) 0px 5px 15px"
    }
    else if (bad_score > 5){
        parent_box.style.border = "4px solid red";
        link_input.value = "Link Is Dangerous !"
        link_input.style.boxShadow = "rgba(232, 197, 24, 0.81) 0px 5px 15px"
    }

}

document.getElementById("check-btn").addEventListener("click", checkMalicious);