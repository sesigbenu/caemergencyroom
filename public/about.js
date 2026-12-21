window.onload = loadFacts;

// Fetch call: gets the hospitals from our server and shows the count and the data time
async function loadFacts(){
    try{
        const response = await fetch('/api/hospitals');
        const data = await response.json();
        document.getElementById('erCount').textContent = document.getElementById('erCount').textContent = (data.hospitals || data.rows).length;
        document.getElementById('updatedAt').textContent = data.updatedAt;
    } catch(error){
        document.getElementById('erCount').textContent = 'not available';
        document.getElementById('updatedAt').textContent = 'not available';
    }
}
