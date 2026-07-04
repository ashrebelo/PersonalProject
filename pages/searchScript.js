const breedSearchForm = document.getElementById('breedSearchForm');
const breedInput = document.getElementById('breedInput');
const searchMessage = document.getElementById('searchMessage');
const searchResults = document.getElementById('searchResults');

breedSearchForm.addEventListener('submit', (event) => {
	event.preventDefault();
	searchDogBreed();
});

async function searchDogBreed() {
	let imgTag = document.createElement('img');
	let p = document.createElement('p');
	let h4 = document.createElement('h4');
	const breedName = breedInput.value.trim();

	if (!breedName) {
		searchMessage.innerHTML = 'Type a breed name to search.';
		searchResults.innerHTML = '';
		return;
	}

	searchMessage.innerHTML = 'Searching...';
	searchResults.innerHTML = '';

	try {
		const breedData = await getBreedData(breedName);

		if (!breedData) {
			searchMessage.innerHTML = 'Breed not found. Try again.';
			return;
		}

		if (breedData.imageUrl) {
			imgTag.src = breedData.imageUrl;
			imgTag.alt = `${breedData.title} dog breed`;
			imgTag.style.maxWidth = '400px';
			searchResults.appendChild(imgTag);
		}

		h4.innerHTML = breedData.title;
		p.innerHTML = breedData.breedInfo;
		searchResults.appendChild(h4);
		searchResults.appendChild(p);
		searchMessage.innerHTML = '';
	} catch (error) {
		console.error('Search error:', error);
		searchMessage.innerHTML = 'Breed not found. Try again.';
		searchResults.innerHTML = '';
	}
}

async function getBreedData(breedName) {
	const searchBreed = formatBreedName(breedName);
	const searchQuery = `${searchBreed} dog breed`;

	try {
		const searchRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchQuery)}&format=json&origin=*`);

		if (!searchRes.ok) {
			return null;
		}

		const searchData = await searchRes.json();
		const firstMatch = searchData?.query?.search?.[0];

		if (!firstMatch) {
			return null;
		}

		const summaryRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(firstMatch.title)}`);

		if (!summaryRes.ok) {
			return {
				title: firstMatch.title,
				imageUrl: '',
				breedInfo: 'No breed summary was found.'
			};
		}

		const summaryData = await summaryRes.json();
		return {
			title: summaryData.title || firstMatch.title,
			imageUrl: summaryData.thumbnail?.source || summaryData.originalimage?.source || '',
			breedInfo: summaryData.extract || 'No breed summary was found.'
		};
	} catch (error) {
		console.error('Error fetching breed data:', error);
		return null;
	}
}

function formatBreedName(breedName) {
	const cleanedBreedName = breedName.toLowerCase().replace(/[^a-z\s-]/g, '');
	return cleanedBreedName.trim();
}
