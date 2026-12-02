import React from 'react';

import ChristmasLyrics from "./ChristmasLyrics";
import styles from "../tools/styles";
import createMuiTheme from "@material-ui/core/styles/createMuiTheme";
import getPeople from "../data/people";
import getScriptures from "../data/scriptures";
import getSongs from "../data/songs";
import Family from "./components/Family";

const title = "Christmas";
const drawerWidth = 370;

// Navigation
// Doesn't work very well, so I inlined the scriptures
// const _iOSDevice = !!navigator.platform.match(/iOS|iPhone|iPod|iPad/i);
// const _androidDevice = !!navigator.platform.match(/Android/i);
// const linkPrefix = _iOSDevice || _androidDevice ? "gospellibrary://content/scriptures/" : "https://www.churchofjesuschrist.org/study/scriptures/";
// const handleNavigate = scripture => () => window.open(linkPrefix + scripture.link, "_blank");

const DataProvider = () => {
    // Configure styles and theme
    const classes = styles(drawerWidth);
    const theme = createMuiTheme({palette: {type: "dark"}});

    const showFamilyPicker = true;
    const availableFamilies = ["Nielsen_ck", "Nielsen_f"];

    let props = {classes, theme};

    // Create hooks
    const [family, setFamily] = React.useState(() => {
        const stored = localStorage.getItem("family");
        return availableFamilies.includes(stored) ? stored : "";
    });

    if (!family) {
        // Set up handlers
        const handleSetFamily = family => () => {
            localStorage.setItem("family", family);
            setFamily(family);
        };
        props = {...props, handleSetFamily, showFamilyPicker};
        return (
            <Family {...props} />
        );
    }

    // Pull in all the data
    const people = getPeople()[family];
    const scriptures = getScriptures();
    const songs = getSongs();

    // Clear the local storage if it's too old
    const now = new Date();
    // State is namespaced per family; only this family's keys are cleared
    const prefix = `${family}:`;
    const datestamp = localStorage.getItem(`${prefix}datestamp`);
    if(!datestamp || new Date(now - 1000 * 60 * 60 * 24 * 250) > (new Date(datestamp))) {
        Object.keys(localStorage)
            .filter(key => key.startsWith(prefix))
            .forEach(key => localStorage.removeItem(key));
    }

    // Set the sung count
    songs.forEach(song => song.sung = (localStorage.getItem(`${prefix}${song.title}`) || "0"));

    // Set the scripture used status
    scriptures.forEach(scripture => scripture.used = (localStorage.getItem(`${prefix}scripture_${scripture.date}`) || "0"));

    const getLocation = () => decodeURI(window.location.hash.split("#")[1]);
    const handleNewFamily = () => {
        localStorage.setItem("family", "");
        setFamily("");
    };

    props = {
        ...props,
        classes, theme, title, people, scriptures, songs, family,
        getLocation, handleNewFamily, showFamilyPicker,
    };

    return (
        <ChristmasLyrics {...props} />
    );
};

export default DataProvider;
