const geneBtn = document.getElementById('geneDogBtn');
const dogSection = document.getElementById('displayDog');
const displayText = document.getElementById('displayText');

async function getRandomDog() {
    let imgTag = document.createElement('img');
    let p = document.createElement('p');
    let h4 = document.createElement('h4');
    const res = await fetch('https://dog.ceo/api/breeds/image/random');
    const data = await res.json();
    imgTag.src = data.message;
    imgTag.style.maxWidth = '400px';
    const breedName = getDogBreed(data.message);
    const dogInfo = await displayDogInfo(breedName);
    dogSection.innerHTML = '';
    dogSection.appendChild(imgTag);
    h4.innerHTML = breedName.replace('_', ' ');
    p.innerHTML = dogInfo;
    dogSection.appendChild(h4);
    dogSection.appendChild(p);
}

async function displayDogInfo(breed) {
    let dogInfo = document.createElement('p');
    try {
        const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${breed}`);
        if (!res.ok) {
            return 'Unable to get Dog Breed Information';
        }

        const data = await res.json();
        return data.extract;
        
    } catch (error) {
        console.error("Error fetching dog info:", error);
        return 'Unable to get Dog Breed Information';
    }
}

function getDogBreed(url) {
    const list = url.split('/');
    const index = list.indexOf('breeds');
    let breedRaw = list[index + 1];

    if (breedRaw.includes('-')) {
        let parts = breedRaw.split('-');
        parts = parts.map(word => word.charAt(0).toUpperCase() + word.slice(1));
        parts.reverse();        
        return parts.join('_');
    }
    return breedRaw.charAt(0).toUpperCase() + breedRaw.slice(1);
}

geneBtn.addEventListener('click', () => {
    displayText.innerHTML = 'Loading...'
    getRandomDog();
})