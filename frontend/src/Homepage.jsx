import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, useLocation } from "react-router-dom"
import Slider from '@mui/material/Slider';
import IconButton from '@mui/material/IconButton';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios'
import style_list from './App.module.css'

function getAverageRating(reviews) {
    if (!reviews || reviews.length === 0) return 0;

    let sum = 0;
    for (let i = 0; i < reviews.length; i++) {
        sum += Number(reviews[i].rating ?? reviews[i].score ?? 0);
    }
    return sum / reviews.length;
}
function Homelist() {
    const [alist, setalist] = useState([])
    const token = localStorage.getItem('token') || '';
    const email = localStorage.getItem('email') || '';
    const navigate = useNavigate();
    const [locate, setlocate] = useState('')
    const [bedroom, setbedroom] = useState('')
    const [start, setstart] = useState('')
    const [end, setend] = useState('')
    const [priceRange, setPriceRange] = useState([300, 500]);
    const [search, setsearch] = useState(0)
    const [find, setfind] = useState(false)
    const [sortMode, setSortMode] = useState('default');
    const [sortOpen, setSortOpen] = useState(false);
    function handleChooseSort(mode) {
        setSortMode(mode);
        setSortOpen(false);

        setsearch(k => k + 1);
    }

    function getSortLabel() {
        if (sortMode === 'ratingAsc') return 'rating ⬆';
        if (sortMode === 'ratingDesc') return 'rating ⬇';
        if (sortMode === 'priceAsc') return 'price ⬆';
        if (sortMode === 'priceDesc') return 'price ⬇';
        return 'default';
    }
    useEffect(() => {
        (async () => {
            try {
                const response = await axios.get('http://localhost:5005/listings', {});
                const all = response.data.listings

                const id = all.map(function (x) { return x.id; });

                const details = await Promise.all(
                    id.map(async (listingId) => {
                        const d = await axios.get(`http://localhost:5005/listings/${listingId}`);
                        const full = d.data?.listing || d.data || {};
                        full.id = listingId;
                        return full;
                    })
                );
                const published = details.filter(x =>
                    x.published === true ||
                    (Array.isArray(x.availability) && x.availability.length != 0)
                );
                const myBookedListingIds = new Set();
                if (token && email) {
                    const bkRes = await axios.get('http://localhost:5005/bookings', {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const bookings = bkRes.data.bookings || [];
                    const myBookings = bookings.filter(b =>
                        b.owner === email &&
                        (b.status === 'accepted' || b.status === 'pending')
                    );
                    myBookings.forEach(b => {
                        myBookedListingIds.add(String(b.listingId));
                    });
                }

                const filters = published.filter(function (x) {
                    var password = false;
                    var passbed = false;
                    var passdate = false;
                    var passprice = false;
                    const words = (locate || '').trim().toLowerCase().split(/\s+/).filter(w => w.length > 0);
                    const title = (x.title || '').toLowerCase();
                    const city = ((x.address && x.address.city) ? String(x.address.city) : '').toLowerCase();
                    if (words.length === 0) {
                        password = true;
                    }
                    for (var i = 0; i < words.length; i++) {
                        var w = words[i];
                        if (title.indexOf(w) !== -1 || city.indexOf(w) !== -1) {
                            password = true;
                        }
                    }
                    if (bedroom == '') {
                        passbed = true;
                    }
                    if (Number(x.metadata.bedrooms) >= bedroom) {
                        passbed = true;
                    }

                    if (x.price >= priceRange[0] && x.price <= priceRange[1]) {
                        passprice = true;
                    }

                    if (start == '' && end == '') {
                        passdate = true
                    } else {
                        passdate = false;
                        for (var j = 0; j < x.availability.length; j++) {
                            if (new Date(x.availability[j].start) <= new Date(start) &&
                                new Date(x.availability[j].end) >= new Date(end)) {
                                passdate = true;
                                break;
                            }
                        }
                        if (new Date(end) < new Date(start)) {
                            passdate = false;

                        }
                    }
                    if (password || passbed || passdate || passprice) {
                        setfind(true)
                    }



                    return password && passbed && passprice && passdate;
                });
                const baseList = (search === 0) ? published : filters;


                const bookedFirst = [];
                const others = [];

                baseList.forEach(listing => {
                    const isBookedByMe = myBookedListingIds.has(String(listing.id));
                    if (isBookedByMe) {
                        bookedFirst.push(listing);
                    } else {
                        others.push(listing);
                    }
                });


                const sortByTitle = (a, b) =>
                    (a.title || '').localeCompare(b.title || '', undefined, { sensitivity: 'base' });

                bookedFirst.sort(sortByTitle);
                others.sort(sortByTitle);

                const finalList = [...bookedFirst, ...others];
                let sortedList = finalList;

                if (sortMode === 'ratingAsc') {
                    sortedList = finalList.slice().sort((a, b) => {
                        return getAverageRating(a.reviews) - getAverageRating(b.reviews);
                    });
                } else if (sortMode === 'ratingDesc') {
                    sortedList = finalList.slice().sort((a, b) => {
                        return getAverageRating(b.reviews) - getAverageRating(a.reviews);
                    });
                } else if (sortMode === 'priceAsc') {
                    sortedList = finalList.slice().sort((a, b) => a.price - b.price);
                } else if (sortMode === 'priceDesc') {
                    sortedList = finalList.slice().sort((a, b) => b.price - a.price);
                }

                setalist(sortedList);

                console.log("home detail:", published)
            }
            catch (error) {
                console.log(error);
                alert(error.response?.data?.error || 'Something went wrong')
            }
        })();
    }, [search, sortMode]);
    return (
        <div className={style_list.homepage_total}>
            <div className={style_list.filter_total}>
                <div className={style_list.filter}>
                    <input placeholder="search city location/Title" onChange={(e) => setlocate(e.target.value)} />
                    <input placeholder="Number of bedrooms" type="number" onChange={(e) => setbedroom(e.target.value)} />
                    <h4>Start:</h4>
                    <input type="date" onChange={(e) => setstart(e.target.value)} />
                    <h4>End:</h4>
                    <input type="date" onChange={(e) => setend(e.target.value)} />
                    <IconButton className={style_list.searchbutton} type="button" aria-label="search" onClick={() => setsearch(k => k + 1)} >
                        <SearchIcon />
                    </IconButton>
                    <div className={style_list.sortDropdown}>
                        <button type="button" className={style_list.sortTrigger} onClick={() => setSortOpen(open => !open)}>
                            {getSortLabel()}
                            <span className={style_list.sortArrow}>▾</span>
                        </button>
                        {sortOpen && (
                            <div className={style_list.sortMenu}>
                                <div className={style_list.sortItem} onClick={() => handleChooseSort('default')}>
                                    default
                                </div>
                                <div className={style_list.sortItem} onClick={() => handleChooseSort('ratingDesc')}>
                                    rating ⬇
                                </div>
                                <div className={style_list.sortItem} onClick={() => handleChooseSort('ratingAsc')}>
                                    rating ⬆
                                </div>
                                <div className={style_list.sortItem} onClick={() => handleChooseSort('priceDesc')}>
                                    price ⬇
                                </div>
                                <div className={style_list.sortItem} onClick={() => handleChooseSort('priceAsc')}>
                                    price ⬇
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <div className={style_list.sliderWrap}>
                    <div className={style_list.sliderHeader}>
                        Price range: ${priceRange[0]} — ${priceRange[1]}
                    </div>
                    <Slider
                        value={priceRange}
                        onChange={(e, v) => setPriceRange(v)}
                        valueLabelDisplay="auto"
                        min={0}
                        max={10000}
                        step={10}
                        disableSwap
                    />
                </div>
            </div>
            <div className={style_list.sectionDivider} role="separator" aria-hidden="true" />
            <h2>All The Results</h2>
            <div className={style_list.homepage}>
                {alist.length > 0 ? (
                    alist.map(item => (
                        <div key={item.id} className={style_list.each_item} onClick={function () {
                            let d = 0;
                            if (start && end) {
                                const S = new Date(start);
                                const E = new Date(end);
                                if (!isNaN(S) && !isNaN(E) && E >= S) {
                                    d = Math.ceil((E - S) / 86400000);
                                    if (d < 1) d = 1;
                                }
                            }
                            navigate(`/${item.id}`, { state: { days: d } });
                        }}>
                            <h3>{item.title}</h3>
                            <div>{item.Title}</div>
                            <div><b>Price:</b> ${item.price}(per night)</div>
                            <div><b>Address:</b> {item.address.street}, {item.address.city}, {item.address.country}</div>
                            <div className={style_list.box}>
                                {item.thumbnail && (
                                    <img src={item.thumbnail} alt={item.title} />
                                )}
                            </div>
                            <div>Total reviews: {item.reviews.length}</div>
                        </div>
                    ))
                ) : (
                    <h3>No listings are available!</h3>
                )}
            </div>

        </div>
    );
}
function Hdetail() {
    const navigate = useNavigate();
    const { id } = useParams();
    const token = localStorage.getItem('token') || '';
    const email = localStorage.getItem('email') || '';
    const [inf, setinf] = useState('')
    const [bookinf, setbookinf] = useState('');
    const [bookarea, setbookarea] = useState(false);
    const [bookbutton, setbookbutton] = useState(true);
    const [bookcheck, setbookcheck] = useState(false);
    const [bookinformation, setbookinformaion] = useState(false);
    const [allbook, setallbook] = useState([])
    const [bookreview, setbookreview] = useState(false)
    const [review, setreview] = useState([{ score: '', comment: '' }])
    const [score, setscore] = useState('');
    const [comment, setcomment] = useState('');
    //   const [bookprice,setbookprice] = useState(0);
    const [ranges, setRanges] = useState([{ start: '', end: '' }]);
    const [available, setavailable] = useState([]);
    const location = useLocation();
    const days = location.state?.days;
    if (token == '') {
        return (<Link to="/Login">Please login for booking!</Link>)
    }
    console.log('days', days)
    function changeStart(i, value) {
        const next = ranges.slice();
        next[i].start = value;
        setRanges(next);
    }

    function changeEnd(i, value) {
        const next = ranges.slice();
        next[i].end = value;
        setRanges(next);
    }
    function calcDays() {
        if (!ranges || ranges.length === 0) return 0;
        const r = ranges[0];
        if (!r.start || !r.end) return 0;
        const startDate = new Date(r.start);
        const endDate = new Date(r.end);
        if (isNaN(startDate) || isNaN(endDate)) return 0;
        const diffMs = endDate - startDate;
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 1;
    }
    const bookprice = Number(inf.price || 0) * calcDays();
    function isValid() {
        if (!ranges || ranges.length === 0) {
            alert('Please add at least one date range.');
            return false;
        }

        const r = ranges[0];
        if (!r.start || !r.end) {
            alert('Date range ' + ': start/end required.');
            return false;
        }
        if (new Date(r.end) < new Date(r.start)) {
            alert('Date range ' + ': end must be greater than start.');
            return false;
        }
        for (var j = 0; j < available.length; j++) {
            if (new Date(available[j].start) <= new Date(ranges[0].start) &&
                new Date(available[j].end) >= new Date(ranges[0].end)) {
                return true;
            }
        }
        alert('Please choose available date in showing range')
        return false;
    }
    useEffect(() => {
        (async () => {
            try {
                const response = await axios.get(`http://localhost:5005/listings/${id}`);
                const all = response.data?.listing || {};
                setinf(all)
                setavailable(Array.isArray(all.availability) ? all.availability : [])
                const res = await axios.get('http://localhost:5005/bookings', { headers: { Authorization: `Bearer ${token}` }, });
                const allbooking = (res.data.bookings || [])
                // .filter(
                //         (item) => item.id === id)
                setbookinf(allbooking);
                const bookname = allbooking.filter((item) => item.owner == email && item.listingId == id)
                setallbook(bookname)
                if (bookname.length > 0) {
                    setbookinformaion(true)
                }
                //if accept,show review area
                const bookaccept = bookname.filter((item) => item.status == 'accepted')
                if (bookaccept.length > 0) {
                    setbookreview(true)
                }


            } catch (err) {
                console.log(err);
                alert(err.response?.data?.error || 'Loading information failed');
            }
        })();
    }, [bookcheck, bookarea]);
    console.log('avail', available)
    console.log('booking', bookinf)
    console.log('mybook', allbook)
    console.log("listing information:", inf)
    console.log('date', ranges)
    const allprice = Number(inf.price) * calcDays();
    const createbooking = async (e) => {
        e.preventDefault();
        if (!isValid()) return;
        const body = {
            dateRange: ranges,
            totalPrice: allprice
        };

        try {
            const resp = await axios.post(
                `http://localhost:5005/bookings/new/${id}`,
                body,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            alert('Booking successfully! Waiting host confirm');
            setbookcheck(false)
            setbookinformaion(true)
            setbookarea(false);
            setbookcheck(false);
            setbookbutton(true);
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.error || 'Booking failed');
        }
    }
    async function submitReview() {
        const bookaccept = allbook.filter((item) => item.status == 'accepted')
        if (!score || !comment) {
            alert('Please fill in score and comment.');
            return;
        } else if (score > 5 || score < 0) {
            alert('Please fill score range 0-5');
            return;
        }
        try {
            const body = {
                review: { score: score, comment: comment, },
            }
            const reviews = await axios.put(
                `http://localhost:5005/listings/${id}/review/${bookaccept[0].id}`,
                body,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
        } catch (err) {
            console.log(err);
            alert(err.response?.data?.error || 'Loading information failed');
        }
    }

    return (
        <div className={style_list.comment_page}>
            <button onClick={() => navigate('/')}>Back</button>
            <div className={style_list.page_high}>
                <div>
                    <b>Title:</b> {inf.title}
                </div>
                <div>
                    <b>Address:</b>
                    {(inf.address && inf.address.street) ? inf.address.street : ''}{inf.address && inf.address.street ? ', ' : ''}
                    {(inf.address && inf.address.city) ? inf.address.city : ''}{inf.address && inf.address.city ? ', ' : ''}
                    {(inf.address && inf.address.country) ? inf.address.country : ''}
                </div>
                <div>
                    <b>Amenities:</b>
                    {Array.isArray(inf.metadata && inf.metadata.amenities) ? inf.metadata.amenities.join(', ') : ''}
                </div>
                <div>
                    {Number(days) > 0
                        ? <div>
                            <b>Price (per stay):</b> ${Number(inf.price || 0) * Number(days)}
                        </div>
                        : <div>
                            <b>Price (per night):</b> ${inf.price || 0}
                        </div>}
                </div>
                <div>
                    <b>Property type:</b>
                    {(inf.metadata && inf.metadata.propertyType) || ''}
                </div>
                {/* <div><b>Reviews:</b> {(inf.reviews) || 'None review'}</div> */}
                <div>
                    <b>Bedrooms number:</b> {(inf.metadata && inf.metadata.bedrooms) || 0}
                </div>
                <div>
                    <b>Beds number/Beds Type:</b> {(inf.metadata && inf.metadata.beds) || 0} / {(inf.metadata && inf.metadata.type) || ''}
                </div>
                <div>
                    <b>Bathrooms number:</b> {(inf.metadata && inf.metadata.bathrooms) || 0}
                </div>
            </div>
            <div className={style_list.review_total}>
                <div className={style_list.review_tit}>
                    <b>Reviews:</b>{' '}
                    {Array.isArray(inf.reviews) && inf.reviews.length > 0
                        ? inf.reviews.length + ' review(s)'
                        : 'None review'}
                </div>
                <div className={style_list.review_list}>
                    {Array.isArray(inf.reviews) && inf.reviews.map((rv, idx) => (
                        <div key={idx} className={style_list.review_each}>
                            <div><b>Score(0-5):</b> {rv.score ?? rv.rating ?? 0}</div>
                            <div><b>Comment:</b> {rv.comment || ''}</div>
                        </div>
                    ))}
                </div>
            </div>
            <div className={style_list.book_now}>
                {token ? (
                    bookbutton ? (
                        <button onClick={() => setbookarea(true)}>Booking now</button>
                    ) : (<div><b>Booking confirm</b></div>)
                ) : (
                    <div>
                        <Link to="/Login">Please login for booking!</Link>
                    </div>
                )}
            </div>
            {bookarea &&
                <div className={style_list.book_now_show}>
                    <div className={style_list.show_high}>
                        <div className={style_list.avail}>Available booking date:{available.map((r, i) => (
                            <h5 key={i}>{r.start} to {r.end}</h5>
                        ))}
                        </div>
                        <h2>Date start:</h2>
                        <input type="date" value={ranges[0].start} onChange={(e) => {
                            const copy = [...ranges];
                            copy[0].start = e.target.value;
                            setRanges(copy);
                        }} />
                        <h2>Date end:</h2>
                        <input type="date" value={ranges[0].end} onChange={(e) => {
                            const copy = [...ranges];
                            copy[0].end = e.target.value;
                            setRanges(copy);
                        }} />
                    </div>
                    <div className={style_list.show_low}>
                        <button type='submit' onClick={() => { setbookarea(false); setbookcheck(true); setbookbutton(false) }}>Booing confirm</button>
                        <button onClick={() => setbookarea(false)}>cancel</button>
                    </div>
                </div>}
            {bookcheck &&
                <div className={style_list.book_check}>
                    <div className={style_list.check_top}>
                        <div>{ranges[0].start} to {ranges[0].end} </div>
                        <div>Total price:{bookprice}$</div>
                        <div>Booking's length:{calcDays()} days</div>
                    </div>
                    <div className={style_list.check_actions}>
                        <button type='submit' onClick={createbooking}>Booking</button>
                        <button onClick={() => { setbookarea(true); setbookcheck(false); setbookbutton(true) }}>Cancel</button>
                    </div>
                </div>
            }
            {bookinformation &&
                <div className={style_list.book_info}>
                    <h3>You have booked</h3>
                    {allbook.map(item => (
                        <div key={item.id} className={style_list.book_item}>
                            <div>Name: {item.owner}</div>
                            <div>Date: {item.dateRange[0].start} to {item.dateRange[0].end}</div>
                            <div>Total price: {item.totalPrice}</div>
                            <div>Status:{item.status}</div>
                        </div>
                    ))}
                </div>
            }
            {bookreview &&
                <div className={style_list.review_form}>
                    <form onSubmit={submitReview}>
                        <div className={style_list.review_fields}>
                            <div>Score(0-5): <input type='number' onChange={(e) => setscore(e.target.value)} /></div>
                            <div>Comment: <input onChange={(e) => setcomment(e.target.value)} /></div>
                        </div>
                        <button type='submit'>post</button>
                    </form>
                </div>}
        </div>
    )
}
export { Homelist, Hdetail }