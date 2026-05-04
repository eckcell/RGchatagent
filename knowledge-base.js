/**
 * Riskguard Knowledge Base Browser Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('kb-search-input');
    const searchBtn = document.getElementById('search-btn');
    const resultsContainer = document.getElementById('results-container');
    const filterPills = document.querySelectorAll('.filter-pill');

    // 1. Configuration
    const DEFAULT_WEBHOOK = 'https://fatthuat.app.n8n.cloud/webhook/search-documents';
    let webhookUrl = localStorage.getItem('rg_search_webhook_url') || DEFAULT_WEBHOOK;
    let currentCategory = 'all';

    // 2. Search Logic
    async function performSearch(query) {
        if (!query && currentCategory === 'all') {
            // Optional: Show default/recent documents
            return;
        }

        resultsContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                <div class="gold-text">Searching Knowledge Base...</div>
            </div>
        `;

        try {
            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: query,
                    category: currentCategory === 'all' ? undefined : currentCategory
                })
            });

            if (!response.ok) throw new Error('Search failed with status: ' + response.status);

            const text = await response.text();
            if (!text) {
                // n8n returns an empty body if the vector search node returns 0 items
                // because the workflow branch stops before reaching the response node.
                renderResults([]);
                return;
            }

            const data = JSON.parse(text);
            renderResults(data.results || []);

        } catch (error) {
            console.error('Search Error:', error);
            resultsContainer.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--error);">
                    ⚠️ Error performing search: ${error.message}
                    <br><small class="text-muted">Ensure your n8n workflow is active and configured correctly.</small>
                </div>
            `;
        }
    }

    // 3. Render Logic
    function renderResults(results) {
        if (results.length === 0) {
            resultsContainer.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                    <p class="text-muted">No documents found matching your query.</p>
                </div>
            `;
            return;
        }

        resultsContainer.innerHTML = '';
        results.forEach((res, index) => {
            const card = document.createElement('div');
            card.className = 'result-card glass';
            card.style.animationDelay = `${index * 0.1}s`;
            
            const metadata = res.metadata || {};
            const source = metadata.source || 'Unknown Source';
            const date = metadata.uploaded_at ? new Date(metadata.uploaded_at).toLocaleDateString() : 'N/A';
            const score = res.similarity ? Math.round(res.similarity * 100) : null;

            card.innerHTML = `
                <div class="result-meta">
                    <span>${source}</span>
                    <span>${date}</span>
                </div>
                <div class="result-title">${extractTitle(res.content, source)}</div>
                <p class="result-preview">${res.content}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto;">
                    <div class="btn btn-gold" style="padding: 6px 16px; font-size: 0.8rem;">View Details</div>
                    ${score ? `<div class="text-muted" style="font-size: 0.75rem;">Relevance: ${score}%</div>` : ''}
                </div>
            `;

            card.addEventListener('click', () => showFullContent(res));
            resultsContainer.appendChild(card);
        });
    }

    function extractTitle(content, source) {
        // Try to get first line as title, or fallback to source
        const firstLine = content.split('\n')[0].trim();
        return firstLine.length < 50 ? firstLine : source.replace('.csv', '').replace(/_/g, ' ');
    }

    function showFullContent(result) {
        // For Phase 3, we'll just use a simple alert or modal
        // We'll implement a proper modal in Phase 7
        alert(`Full Content Preview:\n\n${result.content.substring(0, 1000)}...`);
    }

    // 4. Event Listeners
    searchBtn.addEventListener('click', () => performSearch(searchInput.value));
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch(searchInput.value);
    });

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            
            // Map pill text to category
            const text = pill.textContent.toLowerCase();
            if (text.includes('quotation')) currentCategory = 'quotation_requirements';
            else if (text.includes('underwriter')) currentCategory = 'underwriter_contacts';
            else if (text.includes('policy')) currentCategory = 'policy_information';
            else currentCategory = 'all';

            performSearch(searchInput.value);
        });
    });

    // Add Animation CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .result-card {
            animation: fadeInUp 0.5s var(--ease-breath) both;
        }
    `;
    document.head.appendChild(style);
});
