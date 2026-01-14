/* 
 * Copyright © 2025 Kenny
 * This file is part of Tila and is licensed under the GNU GPLv3.
 * -------------------------------------------------------------------------------
 */

const { tila, wtype, prefix } = require("../core")
const fetch = require("node-fetch")

// 1. Anime Wallpaper
tila({
    cmd: "animewall",
    desc: "get random anime wallpaper",
    fromMe: wtype,
    react: "🖼️",
    type: "anime",
}, async (m) => {
    try {
        const res = await fetch("https://nekos.best/api/v2/wallpaper")
        const json = await res.json()
        return m.send(json.results[0].url, { caption: "> here's your anime wallpaper" }, "image")
    } catch (e) {
        return await m.sendErr(e)
    }
})

// 2. Anime Studio Info
tila({
    cmd: "studio",
    desc: "search for anime studio information",
    fromMe: wtype,
    react: "🏢",
    type: "anime",
}, async (m, text) => {
    try {
        if (!text) return m.send("_*provide studio name to search!*_")
        const res = await fetch(`https://api.jikan.moe/v4/producers?q=${encodeURIComponent(text)}&limit=1`)
        const json = await res.json()
        if (!json.data || json.data.length < 1) return m.send("_*no studio found!*_")
        const studio = json.data[0]
        let info = `🏢 *${studio.titles[0].title}*\n\n`
        info += `📝 *About:* ${studio.about || "No information available"}\n`
        info += `🔗 *Link:* ${studio.url}`
        return m.send(studio.images.jpg.image_url, { caption: info }, "image")
    } catch (e) {
        return await m.sendErr(e)
    }
})

// 3. Anime Voice Actor (Seiyuu) Search
tila({
    cmd: "seiyuu|va",
    desc: "search for anime voice actor info",
    fromMe: wtype,
    react: "🎙️",
    type: "anime",
}, async (m, text) => {
    try {
        if (!text) return m.send("_*provide voice actor name!*_")
        const res = await fetch(`https://api.jikan.moe/v4/people?q=${encodeURIComponent(text)}&limit=1`)
        const json = await res.json()
        if (!json.data || json.data.length < 1) return m.send("_*no voice actor found!*_")
        const person = json.data[0]
        let info = `🎙️ *${person.name}*\n\n`
        info += `📅 *Birthday:* ${person.birthday || "Unknown"}\n`
        info += `📝 *About:* ${person.about || "No information available"}`
        return m.send(person.images.jpg.image_url, { caption: info }, "image")
    } catch (e) {
        return await m.sendErr(e)
    }
})

// 4. Anime Schedule (Today)
tila({
    cmd: "schedule",
    desc: "get today's anime schedule",
    fromMe: wtype,
    react: "📅",
    type: "anime",
}, async (m) => {
    try {
        const res = await fetch("https://api.jikan.moe/v4/schedules?limit=10")
        const json = await res.json()
        let msg = "📅 *TODAY'S ANIME SCHEDULE* 📅\n\n"
        json.data.forEach(anime => {
            msg += `• *${anime.title}* (${anime.aired.from.split('T')[1].slice(0,5)})\n`
        })
        return m.send(msg)
    } catch (e) {
        return await m.sendErr(e)
    }
})

// 5. Random Anime Fact
tila({
    cmd: "animefact",
    desc: "get a random anime fact",
    fromMe: wtype,
    react: "💡",
    type: "anime",
}, async (m) => {
    try {
        const res = await fetch("https://anime-facts-rest-api.herokuapp.com/api/v1")
        const json = await res.json()
        const randomAnime = json.data[Math.floor(Math.random() * json.data.length)]
        const factRes = await fetch(`https://anime-facts-rest-api.herokuapp.com/api/v1/${randomAnime.anime_name}`)
        const factJson = await factRes.json()
        const randomFact = factJson.data[Math.floor(Math.random() * factJson.data.length)]
        return m.send(`💡 *Anime Fact: ${randomAnime.anime_name}*\n\n${randomFact.fact}`)
    } catch (e) {
        // Fallback if the above API is down
        return m.send("💡 *Anime Fact:* Did you know that 'Spirited Away' is the first anime to win an Academy Award?")
    }
})

// 6. Anime Top Characters
tila({
    cmd: "topchar",
    desc: "get top anime characters",
    fromMe: wtype,
    react: "🏆",
    type: "anime",
}, async (m) => {
    try {
        const res = await fetch("https://api.jikan.moe/v4/top/characters?limit=10")
        const json = await res.json()
        let msg = "🏆 *TOP ANIME CHARACTERS* 🏆\n\n"
        json.data.forEach((char, i) => {
            msg += `${i + 1}. *${char.name}* (${char.name_kanji || ""})\n`
        })
        return m.send(msg)
    } catch (e) {
        return await m.sendErr(e)
    }
})

// 7. Anime Genre Search
tila({
    cmd: "genre",
    desc: "search anime by genre",
    fromMe: wtype,
    react: "📂",
    type: "anime",
}, async (m, text) => {
    try {
        if (!text) return m.send("_*provide genre name (e.g., Action, Romance)!*_")
        const genresRes = await fetch("https://api.jikan.moe/v4/genres/anime")
        const genresJson = await genresRes.json()
        const genre = genresJson.data.find(g => g.name.toLowerCase() === text.toLowerCase())
        if (!genre) return m.send("_*genre not found!*_")
        
        const res = await fetch(`https://api.jikan.moe/v4/anime?genres=${genre.mal_id}&limit=5&order_by=score&sort=desc`)
        const json = await res.json()
        let msg = `📂 *TOP ${genre.name.toUpperCase()} ANIME* 📂\n\n`
        json.data.forEach(anime => {
            msg += `• *${anime.title}* (⭐ ${anime.score})\n`
        })
        return m.send(msg)
    } catch (e) {
        return await m.sendErr(e)
    }
})

// 8. Anime Opening/Ending Search
tila({
    cmd: "theme",
    desc: "get anime opening/ending themes",
    fromMe: wtype,
    react: "🎵",
    type: "anime",
}, async (m, text) => {
    try {
        if (!text) return m.send("_*provide anime name!*_")
        const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(text)}&limit=1`)
        const json = await res.json()
        if (!json.data || json.data.length < 1) return m.send("_*no anime found!*_")
        const animeId = json.data[0].mal_id
        
        const themeRes = await fetch(`https://api.jikan.moe/v4/anime/${animeId}/themes`)
        const themeJson = await themeRes.json()
        
        let msg = `🎵 *THEMES: ${json.data[0].title}* 🎵\n\n`
        msg += `*Openings:*\n${themeJson.data.openings.slice(0, 3).join('\n') || "None"}\n\n`
        msg += `*Endings:*\n${themeJson.data.endings.slice(0, 3).join('\n') || "None"}`
        return m.send(msg)
    } catch (e) {
        return await m.sendErr(e)
    }
})

// 9. Random Anime Recommendation
tila({
    cmd: "randomanime",
    desc: "get a random anime recommendation",
    fromMe: wtype,
    react: "🎲",
    type: "anime",
}, async (m) => {
    try {
        const res = await fetch("https://api.jikan.moe/v4/random/anime")
        const json = await res.json()
        const anime = json.data
        let caption = `🎲 *RANDOM PICK: ${anime.title}*\n\n`
        caption += `📊 *Score:* ${anime.score || "N/A"}\n`
        caption += `📝 *Synopsis:* ${anime.synopsis ? anime.synopsis.slice(0, 200) + "..." : "No synopsis available"}`
        return m.send(anime.images.jpg.large_image_url, { caption }, "image")
    } catch (e) {
        return await m.sendErr(e)
    }
})

// 10. Anime User Stats (MyAnimeList)
tila({
    cmd: "maluser",
    desc: "get MyAnimeList user profile",
    fromMe: wtype,
    react: "👤",
    type: "anime",
}, async (m, text) => {
    try {
        if (!text) return m.send("_*provide MAL username!*_")
        const res = await fetch(`https://api.jikan.moe/v4/users/${encodeURIComponent(text)}/full`)
        const json = await res.json()
        if (json.status === 404) return m.send("_*user not found!*_")
        const user = json.data
        let info = `👤 *MAL USER: ${user.username}*\n\n`
        info += `📊 *Anime Stats:*\n`
        info += `• Total: ${user.statistics.anime.total_entries}\n`
        info += `• Days: ${user.statistics.anime.days_watched}\n`
        info += `• Mean Score: ${user.statistics.anime.mean_score}\n\n`
        info += `🔗 *Link:* ${user.url}`
        return m.send(user.images.jpg.image_url, { caption: info }, "image")
    } catch (e) {
        return await m.sendErr(e)
    }
})
