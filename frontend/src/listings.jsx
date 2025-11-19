import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { BarChart } from '@mui/x-charts/BarChart';
import axios from 'axios'
import style_list from './App.module.css'
import { Rating } from '@smastrom/react-rating'
import '@smastrom/react-rating/style.css'

function Hcreate() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [title, setTitle] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [price, setPrice] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bedtype, setBedtype] = useState('');
  const [beds, setBeds] = useState('');
  const [amenities, setAmenities] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const handleJsonUpload = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    // tyoe check
    if (file.type !== 'application/json') {
      alert('Please upload a .json file');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const data = JSON.parse(text);
        if (!data.title || typeof data.title !== 'string') {
          alert('Invalid JSON: missing "title"');
          return;
        }
        if (!data.address || typeof data.address !== 'object') {
          alert('Invalid JSON: missing "address" object');
          return;
        }
        if (data.price === undefined || data.price === null) {
          alert('Invalid JSON: missing "price"');
          return;
        }
        if (!data.metadata || typeof data.metadata !== 'object') {
          alert('Invalid JSON: missing "metadata" object');
          return;
        }

        setTitle(data.title || '');
        setStreet(data.address.street || '');
        setCity(data.address.city || '');
        setCountry(data.address.country || '');

        setPrice(data.price !== undefined && data.price !== null ? String(data.price) : '');

        setThumbnail(data.thumbnail || '');

        const meta = data.metadata || {};
        setPropertyType(meta.propertyType || '');
        setBathrooms(
          meta.bathrooms !== undefined && meta.bathrooms !== null
            ? String(meta.bathrooms)
            : ''
        );
        setBedrooms(
          meta.bedrooms !== undefined && meta.bedrooms !== null
            ? String(meta.bedrooms)
            : ''
        );
        setBeds(
          meta.beds !== undefined && meta.beds !== null
            ? String(meta.beds)
            : ''
        );
        setBedtype(meta.type || '');
        setAmenities(
          Array.isArray(meta.amenities) ? meta.amenities.join(',') : ''
        );
        setYoutubeUrl(meta.youtubeUrl || '');

        alert('Listing data loaded from JSON!');
      } catch (err) {
        console.error(err);
        alert('Failed to read JSON file: ' + err.message);
      } finally {
        event.target.value = '';
      }
    };

    reader.onerror = () => {
      alert('Error reading file');
      event.target.value = '';
    };

    reader.readAsText(file);
  };

  const createListing = async (e) => {
    e.preventDefault();
    if (title === '' || price === '' || propertyType === '') {
      alert('Please fill in Title, Price, and Property Type');
      return;
    }
    const bathroomsNum = bathrooms === '' ? 0 : Number(bathrooms);
    const bedroomsNum = bedrooms === '' ? 0 : Number(bedrooms);
    const bedsNum = beds === '' ? 0 : Number(beds);
    const body = {
      title: title,
      address: { street: street, city: city, country: country, },
      price: Number(price),
      thumbnail: thumbnail ? thumbnail : 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg',
      metadata: {
        propertyType: propertyType,
        bathrooms: bathroomsNum,
        bedrooms: bedroomsNum,
        beds: bedsNum,
        type: bedtype || 'Single',
        amenities: amenities ? amenities.split(',') : [],
        youtubeUrl: youtubeUrl,
      },
    };

    try {
      const response = await axios.post(
        'http://localhost:5005/listings/new',
        body,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log('listing id = ', response.data.listingId);
      alert('Listing created successfully!');
      navigate('/Host_listings');
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.error || 'Create failed');
    }
  }

  return (
    <div className={style_list.create_total}>
      <h2>Create New Listing</h2>
      <div >
        <label>
          Import listing from JSON:&nbsp;
          <input
            type="file"
            accept="application/json"
            onChange={handleJsonUpload}
          />
        </label>
      </div>
      <form className={style_list.create} onSubmit={createListing}>
        <div className={style_list.create_input}>
          <div className={style_list.input_side}>
            <div>Title: <input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div>Street: <input value={street} onChange={(e) => setStreet(e.target.value)} /></div>
            <div>City: <input value={city} onChange={(e) => setCity(e.target.value)} /></div>
            <div>Country: <input value={country} onChange={(e) => setCountry(e.target.value)} /></div>
            <div>Price per night: <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
            <div>Thumbnail: <input value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} /></div>
            <div>Property Type: <input value={propertyType} onChange={(e) => setPropertyType(e.target.value)} /></div>
          </div>
          <div className={style_list.input_side}>
            <div>Bathrooms: <input type="number" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} /></div>
            <div>Number of bedrooms: <input type="number" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} /></div>
            <div>Number of beds: <input type="number" value={beds} onChange={(e) => setBeds(e.target.value)} />
              Bed type:<input value={bedtype} onChange={(e) => setBedtype(e.target.value)} />
            </div>
            <div>Amenities (comma separated): <input value={amenities} onChange={(e) => setAmenities(e.target.value)} /></div>
            <div>YouTube embed URL (optional): <input value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} /></div>
          </div>
        </div>
        <div className={style_list.button_total}>
          <button className={style_list.button_submit} type="submit">Create</button>
          <button className={style_list.button_cannel} type="button" onClick={() => navigate('/Host_listings')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}


function Hedit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [title, setTitle] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [price, setPrice] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bedtype, setBedtype] = useState('');
  const [beds, setBeds] = useState('');
  const [amenities, setAmenities] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`http://localhost:5005/listings/${id}`);
        const all = res.data?.listing || {};

        setTitle(all.title || '');
        setStreet(all.address?.street || '');
        setCity(all.address?.city || '');
        setCountry(all.address?.country || '');
        setPrice(all.price ?? '');
        setThumbnail(all.thumbnail || '');

        const meta = all.metadata || {};
        setPropertyType(meta.propertyType || 'House');
        setBathrooms(meta.bathrooms ?? '');
        setBedrooms(meta.bedrooms ?? '');
        setBeds(meta.beds ?? '');
        setBedtype(meta.type ?? '');
        setAmenities(Array.isArray(meta.amenities) ? meta.amenities.join(',') : '');
        setYoutubeUrl(meta.youtubeUrl || '');
      } catch (err) {
        console.log(err);
        alert(err.response?.data?.error || 'Loading information failed');
      }
    })();
  }, [id]);
  const collect = async (e) => {
    e.preventDefault();
    try {
      const body = {
        title: title,
        address: { street: street, city: city, country: country, },
        price: Number(price),
        thumbnail: thumbnail ? thumbnail : 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg',
        metadata: {
          propertyType: propertyType,
          bathrooms: Number(bathrooms) || 0,
          bedrooms: bedrooms || 0,
          beds: beds || 0,
          type: bedtype || 'Single',
          amenities: amenities ? amenities.split(',') : [],
          youtubeUrl: youtubeUrl,
        },
      };
      console.log("body", body)
      const response = await axios.put(`http://localhost:5005/listings/${id}`, body, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const mess = response.data
      console.log('message',mess)
      console.log("body change", body)
      alert('Listing changed successfully!');
      navigate('/Host_listings');
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.error || 'Edit failed');
    }


  }
  return (
    <div className={style_list.create_total}>
      <h2>Change Listing information</h2>
      <form className={style_list.create} onSubmit={collect}>
        <div className={style_list.create_input}>
          <div className={style_list.input_side}>
            <div>Title: <input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div>Street: <input value={street} onChange={(e) => setStreet(e.target.value)} /></div>
            <div>City: <input value={city} onChange={(e) => setCity(e.target.value)} /></div>
            <div>Country: <input value={country} onChange={(e) => setCountry(e.target.value)} /></div>
            <div>Price per night: <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
            <div>Thumbnail: <input value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} /></div>
          </div>
          <div className={style_list.input_side}>
            <div>Property Type: <input value={propertyType} onChange={(e) => setPropertyType(e.target.value)} /></div>
            <div>Bathrooms: <input type="number" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} /></div>
            <div>Number of bedrooms: <input type="number" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} /></div>
            <div>Number of beds: <input type="number" value={beds} onChange={(e) => setBeds(e.target.value)} />
              Bed type:<input value={bedtype} onChange={(e) => setBedtype(e.target.value)} />
            </div>
            <div>Amenities (comma separated): <input value={amenities} onChange={(e) => setAmenities(e.target.value)} /></div>
            <div>YouTube embed URL (optional): <input value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} /></div>
          </div>
        </div>
        <div className={style_list.button_total}>
          <button className={style_list.button_submit} type="submit">Change</button>
          <button className={style_list.button_cannel} type="button" onClick={() => navigate('/Host_listings')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}



function Hpub() {
  const navigate = useNavigate();
  const { id } = useParams();
  const token = localStorage.getItem('token') || '';

  const [ranges, setRanges] = useState([{ start: '', end: '' }]);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get(`http://localhost:5005/listings/${id}`);
        const all = response.data?.listing || {};
        setRanges(all.availability)

      } catch (err) {
        console.log(err);
        alert(err.response?.data?.error || 'Loading information failed');
      }
    })();
  }, [id]);

  function addRange() {
    const next = ranges.concat({ start: '', end: '' });
    setRanges(next);
  }

  function removeRange(i) {
    const next = ranges.slice();
    next.splice(i, 1);
    setRanges(next);
  }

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
  //verify start date and end date
  function isValid() {
    if (!ranges || ranges.length === 0) {
      alert('Please add at least one date range.');
      return false;
    }


    for (var i = 0; i < ranges.length; i++) {
      var r = ranges[i];
      if (!r.start || !r.end) {
        alert('Date range ' + (i + 1) + ': start/end required.');
        return false;
      }
      if (new Date(r.end) < new Date(r.start)) {
        alert('Date range ' + (i + 1) + ': end must be greater than start.');
        return false;
      }
    }


    var sorted = ranges.slice().sort((a, b) => {
      return new Date(a.start) - new Date(b.start);
    });

    for (var j = 1; j < sorted.length; j++) {
      var prevEnd = new Date(sorted[j - 1].end);
      var curStart = new Date(sorted[j].start);

      if (curStart < prevEnd) {
        alert(
          'Date ranges overlap or touch: "' +
          sorted[j - 1].start +
          ' to ' +
          sorted[j - 1].end +
          '" and "' +
          sorted[j].start +
          ' to ' +
          sorted[j].end +
          '".'
        );
        return false;
      }
    }

    return true;
  }


  async function Publish(e) {
    e.preventDefault();
    setSaving(true);
    if (!isValid()) {
      setSaving(false);
      return;
    }

    const body = {
      availability: ranges.map((r) => {
        return { start: r.start, end: r.end };
      })
    };

    try {
      await axios.put('http://localhost:5005/listings/publish/' + id, body, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Published!');
      setSaving(false);
      navigate('/Host_listings');
    } catch (err) {
      console.log(err);
      alert((err && err.response && err.response.data && err.response.data.error) || 'Publish failed');
    }
  }

  async function Unpublish() {
    setSaving(true);
    try {
      await axios.put('http://localhost:5005/listings/unpublish/' + id, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Unpublished!');
      setSaving(false);
      navigate('/Host_listings');
    } catch (err) {
      console.log(err);
      alert((err && err.response && err.response.data && err.response.data.error) || 'Unpublish failed');
    }
  }

  return (
    <form className={style_list.publish_page} onSubmit={Publish}>
      <div>
        <h1>Publish page</h1>
        <h2>Add one or more date ranges when this listing is available.</h2>
      </div>
      <div className={style_list.add_date}>
        <div>
          <button className={style_list.add_btn} type="button" onClick={addRange}>+Add date</button>
        </div>
        {ranges.map((r, i) => {
          return (
            <div className={style_list.date_line} key={i}>
              <h3>Start:</h3>
              <input type="date" value={r.start} onChange={function (e) { changeStart(i, e.target.value); }} />
              <h3>End:</h3>
              <input type="date" value={r.end} onChange={function (e) { changeEnd(i, e.target.value); }} />
              <button type="button" onClick={function () { removeRange(i); }}>Remove</button>
            </div>
          );
        })}
      </div>

      <div className={style_list.publish_low}>
        <div className={style_list.public_low_left}>
          <button className={style_list.low_back} type="button" onClick={function () { navigate('/Host_listings'); }}>Back</button>
          <Link to="/Host_listings" onClick={Unpublish}>Click here to cancel publish!</Link>
        </div>
        <button className={style_list.low_publish} type="submit" disabled={saving}>Publish</button>
      </div>
    </form>
  );
}

function Hbook() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token') || '';
  const { id } = useParams();
  const [allbook, setallbook] = useState([])
  const [allbookacp, setallbookacp] = useState([])
  const [statuschange, setstatuschange] = useState(0)
  const [inf, setinf] = useState('')
  const [allaccept, setallaccept] = useState([])
  function onlineDuration(postedOn) {
    if (!postedOn) return '';

    const posted = new Date(postedOn);
    const now = new Date();

    const diffMs = now.getTime() - posted.getTime();
    if (diffMs <= 0) return 'Just now';

    const dayMs = 1000 * 60 * 60 * 24;
    const hourMs = 1000 * 60 * 60;

    const days = Math.floor(diffMs / dayMs);
    const hours = Math.floor((diffMs % dayMs) / hourMs);

    if (days === 0 && hours === 0) {
      return 'Just now';
    } else if (days === 0) {
      return hours + (hours === 1 ? ' hour' : ' hours');
    } else if (hours === 0) {
      return days + (days === 1 ? ' day' : ' days');
    } else {
      return (
        days + (days === 1 ? ' day ' : ' days ') +
        hours + (hours === 1 ? ' hour' : ' hours')
      );
    }
  }
  function countBookedDaysThisYear() {
    const year = new Date().getFullYear();
    var days = 0;

    for (var i = 0; i < allaccept.length; i++) {
      var b = allaccept[i];
      var start = new Date(b.dateRange[0].start);
      var end = new Date(b.dateRange[0].end);

      //current year booking
      if (start.getFullYear() === year || end.getFullYear() === year) {
        var diff = end.getTime() - start.getTime();
        var d = Math.ceil(diff / (1000 * 60 * 60 * 24));
        if (d < 1) d = 1;
        days += d;
      }
    }
    return days;
  }
  function countProfitThisYear() {
    const year = new Date().getFullYear();
    var total = 0;

    for (var i = 0; i < allaccept.length; i++) {
      var b = allaccept[i];
      var start = new Date(b.dateRange[0].start);

      if (start.getFullYear() === year) {
        total += Number(b.totalPrice);
      }
    }
    return total;
  }
  function rangesOverlap(aStart, aEnd, bStart, bEnd) {
    const s1 = new Date(aStart);
    const e1 = new Date(aEnd);
    const s2 = new Date(bStart);
    const e2 = new Date(bEnd);

    return s1 < e2 && s2 < e1;
  }

  function hasOverlapWithAccepted(booking, allBookings) {
    if (!booking.dateRange || booking.dateRange.length === 0) return false;

    const s = booking.dateRange[0].start;
    const e = booking.dateRange[0].end;

    return allBookings.some((b) => {
      if (b.status !== 'accepted') return false;
      if (!b.dateRange || b.dateRange.length === 0) return false;

      const bs = b.dateRange[0].start;
      const be = b.dateRange[0].end;
      return rangesOverlap(s, e, bs, be);
    });
  }
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get('http://localhost:5005/bookings', { headers: { Authorization: `Bearer ${token}` }, });
        const allbooking = (res.data.bookings || []).filter((item) => item.listingId === id)
        const bookingstatus = allbooking.filter((item) => item.status != 'accepted' && item.status != 'declined')
        const allacc = allbooking.filter((item) => item.status == 'accepted')
        setallbook(bookingstatus);
        setallbookacp(allbooking)
        setallaccept(allacc)
        // add some logic!!!! filter all repeat date amd others

        const response = await axios.get(`http://localhost:5005/listings/${id}`);
        const all = response.data?.listing || {};
        setinf(all)

      } catch (err) {
        console.log(err);
        alert(err.response?.data?.error || 'Loading information failed');
      }
    })();
  }, [statuschange]);
  async function acceptBooking(bookingId) {
    try {
      const response = await axios.put(`http://localhost:5005/bookings/accept/${bookingId}`, {}, { headers: { Authorization: `Bearer ${token}` }, });
      console.log('response',response)
      alert('Accept!');
      setstatuschange(prev => prev + 1)
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.error || 'Loading information failed');
    }
  }
  async function declineBooking(bookingId) {
    try {
      const response = await axios.put(`http://localhost:5005/bookings/decline/${bookingId}`, {}, { headers: { Authorization: `Bearer ${token}` }, });
      alert('Decline!');
      console.log('response',response)
      setstatuschange(prev => prev + 1)
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.error || 'Loading information failed');
    }
  }
  console.log('allbooking', allbook)
  console.log("all accept", allbookacp)
  console.log("listing information:", inf)
  return (
    <div className={style_list.bk_wrap}>
      <div className={style_list.bk_header}>
        <button className={style_list.bk_btn} onClick={() => navigate('/Host_listings')}>Back</button>
      </div>
      <h1 className={style_list.bk_title}>Booking Overview</h1>
      <div className={style_list.bk_inf}>
        <div>
          <b>The listing been up online:</b>{' '}{onlineDuration(inf.postedOn)}
        </div>
        <div>
          <b>Days booked this year:</b> {countBookedDaysThisYear()}
        </div>
        <div>
          <b>Total profit this year:</b> ${countProfitThisYear()}
        </div>
      </div>
      <div className={style_list.bk_his}>
        <h2>History :</h2>
        {allbookacp.length > 0 ? allbookacp.map(item => (
          <div key={item.id} className={style_list.bk_row}>
            <div className={style_list.bk_name}>Name: {item.owner}</div>
            <div className={style_list.bk_date}>Date: {item.dateRange[0].start} to {item.dateRange[0].end}</div>
            <div className={style_list.bk_price}>Total price: {item.totalPrice}</div>
            <div className={style_list.bk_status}>Status:{item.status}</div>
            {/* <button onClick={function () { declineBooking(item.id); }}>decline</button> */}
            {/* //accept cannot change to decline */}
          </div>
        )) : <div>No accept</div>}
      </div>
      <div className={style_list.bk_con}>
        <h2>Booking confirm:</h2>
        {allbook.map(item => {
          const conflict = hasOverlapWithAccepted(item, allbookacp);

          return (
            <div key={item.id} className={style_list.bk_row}>
              <div className={style_list.bk_name}>Name: {item.owner}</div>
              <div className={style_list.bk_date}>Date: {item.dateRange[0].start} to {item.dateRange[0].end}</div>
              <div className={style_list.bk_price}>Total price: {item.totalPrice}</div>
              {conflict && (
                <div className={style_list.bk_warning}>
                  ⚠️ This booking overlaps with an already accepted booking!
                </div>
              )}
              <div className={style_list.bk_btns}>
                <button className={style_list.bk_btn_accept} onClick={function () { acceptBooking(item.id); }}>accept</button>
                <button className={style_list.bk_btn_decline} onClick={function () { declineBooking(item.id); }}>decline</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

//SVG rating
function getAverageRating(reviews) {
  if (!reviews || reviews.length === 0) return 0;

  let sum = 0;
  for (let i = 0; i < reviews.length; i++) {
    sum += Number(reviews[i].rating ?? reviews[i].score ?? 0);
  }
  return sum / reviews.length;
}
//get each rating
function geteachRating(reviews){
  const null_review = [0,0,0,0,0];
  if (!reviews || reviews.length === 0) return null_review;
  
  let ea = [0,0,0,0,0];
  for (let i = 0; i < reviews.length; i++) {
    if (Number(reviews[i].rating ?? reviews[i].score) !== 0){
      let ra = Number(reviews[i].rating ?? reviews[i].score) - 1;
      ea[ra]++;
    }
  }
  return ea;
}


function Hostlist() {
  const [hlist, sethlist] = useState([])
  // const [hid, sethid] = useState([])
  const navigate = useNavigate();
  const [refresh, setrefresh] = useState('');
  const myEmail = localStorage.getItem('email') || '';
  const [profits, setProfits] = useState(new Array(31).fill(0));
  const [hoverid, sethoverid] = useState('');
  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get('http://localhost:5005/listings', {});
        // console.log("myemail",myEmail)
        // console.log(response.data.listings)
        const host = (response.data.listings || []).filter(
          (item) => item.owner === myEmail)
        const id = host.map(item => item.id);
        // console.log("id",id);

        const details = await Promise.all(
          id.map(async (listingId) => {
            const d = await axios.get(`http://localhost:5005/listings/${listingId}`);
            const full = d.data?.listing || d.data || {};
            full.id = listingId;
            return full;
          })
        );
        sethlist(details);
        console.log("details", details)

        //2.6.2
        const token = localStorage.getItem('token') || '';
        if (token && id.length > 0) {
          const res = await axios.get('http://localhost:5005/bookings', {
            headers: { Authorization: `Bearer ${token}` },
          });
          const hostIds = host.map(item => String(item.id));
          const allBookings = res.data.bookings || [];

          // status = 'accepted'
          const hostBookings = allBookings.filter((b) => {
            return hostIds.indexOf(String(b.listingId)) !== -1 && b.status === 'accepted';
          });

          const now = new Date();
          const msPerDay = 1000 * 60 * 60 * 24;

          var arr = [];
          for (var i = 0; i <= 30; i++) {
            arr.push(0);
          }

          for (var j = 0; j < hostBookings.length; j++) {
            var bk = hostBookings[j];
            if (!bk.dateRange || bk.dateRange.length === 0) continue;

            var s = new Date(bk.dateRange[0].start);
            var e = new Date(bk.dateRange[0].end);

            var diff = e.getTime() - s.getTime();
            var nights = Math.ceil(diff / msPerDay);
            if (nights < 1) nights = 1;


            var perNight = Number(bk.totalPrice) / nights;

            for (var d = 0; d < nights; d++) {
              var oneDay = new Date(s.getTime() + d * msPerDay);
              var daysAgo = Math.floor((now.getTime() - oneDay.getTime()) / msPerDay);

              // 0-30
              if (daysAgo >= 0 && daysAgo <= 30) {
                arr[daysAgo] += perNight;
              }
            }
          }

          setProfits(arr);
          console.log('profits per day (0=today): ', arr);



        }
      }
      catch (error) {
        console.log(error);
        alert(error.response?.data?.error || 'Something went wrong')
      }
    })();
  }, [refresh]);
  async function Delete(id) {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.delete(`http://localhost:5005/listings/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log('response',response)
      alert('delete success')
      setrefresh('true')
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.error || 'Something went wrong')
    }
  }
  async function Unpublish(id) {
    const token = localStorage.getItem('token');
    try {
      await axios.put('http://localhost:5005/listings/unpublish/' + id, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Unpublished!');
      setrefresh('true')
      navigate('/Host_listings');
    } catch (err) {
      console.log(err);
      alert((err && err.response && err.response.data && err.response.data.error) || 'Unpublish failed');
    }
  }
  var daysAxis = [];
  for (var i = 0; i <= 30; i++) {
    daysAxis.push(i);
  }
  return (
    <div className={style_list.list_total}>
      <div className={style_list.choose_list}>
        <button onClick={() => navigate('/Host_listings')}>host list</button>|
        <button onClick={() => navigate('/All_listings')}>all list</button>
      </div>
      <section className={style_list.profitFrame}>
        <header className={style_list.profitFrameHead}>
          <h3 className={style_list.profitFrameTitle}>Profit in the last 30 days</h3>
        </header>
        <div className={style_list.profitFrameBody}>
          <BarChart
            xAxis={[{
              data: daysAxis,
              label: 'Days ago (0 = today)',
              scaleType: 'band'
            }]}
            series={[{ data: profits, label: 'Profit ($)' }]}
            width={600}
            height={300}
          />
        </div>
      </section>
      <div className={style_list.list_tit}>
        <h2>My Hosted Listings</h2>
        <button className={style_list.createBtn} onClick={() => navigate('/Host_listings/Create')}>create</button>
      </div>
      <div className={style_list.homepage}>
        {hlist.map(item => {
          const avg = getAverageRating(item.reviews);
          return (
            <div key={item.id} className={style_list.each_item}>
              <h3>{item.title}</h3>
              <div><b>Property type:</b> {item.metadata.propertyType}</div>
              <div><b>Beds number/Beds Type:</b> {item.metadata.beds} / {item.metadata.type}</div>
              <div><b>Bathrooms number:</b> {item.metadata.bathrooms}</div>
              <div><b>Price(per night):</b> ${item.price}</div>
              {/* <div><b>Address:</b> {item.address.street}, {item.address.city}, {item.address.country}</div> */}
              <div className={style_list.box}>
                {item.thumbnail && (
                  <img src={item.thumbnail} alt={item.title} />
                )}
              </div>
              <div className={style_list.ratingWrap} onMouseEnter={() => sethoverid(item.id)} onMouseLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  sethoverid(null);
                  }
                }}>
                <b>Rating:</b>{" "}
                {item.reviews.length > 0 ? (
                  <>
                    <Rating
                      value={avg}
                      readOnly
                    />
                    <span >
                      {avg.toFixed(1)} / 5  
                    </span>
                    {/*2.4.4hover each rating percent*/}
                    {hoverid === item.id &&(
                      (()=>{
                        const ea = geteachRating(item.reviews);
                        const all = ea.reduce((a,b) => a+b, 0) || 1;
                        const pct = ea.map(c => Math.round((c * 100) / all));
                        const rows = [5,4,3,2,1].map(star => {
                          const idx = star - 1;
                          return { star, count: ea[idx], p: pct[idx] };
                        });
                        return (
                          <div className={style_list.each_rating_total}>
                            <div className={style_list.each_rating}>
                              {avg.toFixed(1)} / 5 · {all} review{all > 1 ? 's' : ''}
                            </div>
                            <div className={style_list.rating}>
                              {rows.map(r => (
                                <div key={r.star} className={style_list.rating_each} onClick={() => navigate(`/reviews/${item.id}?star=${r.star}`)}
                                  role="button"
                                  tabIndex={0}>
                                  <div>
                                    {r.star}★
                                  </div>
                                  <div className={style_list.rating_bar}>
                                    <div className={style_list.rating_fill} aria-label={`${r.star} stars ${r.p}%`}/>
                                  </div>
                                  <div>
                                    {Number(r.count/all)*100}%
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </>
                ) : (
                  "No rating yet"
                )}
              </div>

              <div><b>Total reviews:</b> {item.reviews.length}</div>
              <div className={style_list.total_btn}>
                <div className={style_list.delete_edit_button}>
                  <button className={style_list.edit_btn} onClick={() => navigate(`/Host_listings/${item.id}/edit`)} >Edit</button>
                  <button className={style_list.delete_btn} onClick={() => Delete(item.id)} >Delete</button>
                </div>
                <div className={style_list.other_button}>
                  <button onClick={() => navigate(`/Host_listings/${item.id}/publish`)} >Publish setting</button>
                  <button onClick={() => Unpublish(item.id)} >Unpublish</button>
                  <button onClick={() => navigate(`/Host_listings/${item.id}/bookstatus`)} >Booking confirm</button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}

function Alllist() {
  const [alist, setalist] = useState([])
  const navigate = useNavigate();
  const [hoverid, sethoverid] = useState('');
  // const myEmail = localStorage.getItem('email') || '';
  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get('http://localhost:5005/listings', {});
        const all = response.data.listings

        const id = all.map(item => item.id);
        // console.log("id",id);

        const details = await Promise.all(
          id.map(async (listingId) => {
            const d = await axios.get(`http://localhost:5005/listings/${listingId}`);
            const full = d.data?.listing || d.data || {};
            full.id = listingId;
            return full;
          })
        );
        setalist(details);
        console.log("details", details)
      }
      catch (error) {
        console.log(error);
        alert(error.response?.data?.error || 'Something went wrong')
      }
    })();
  }, []);
  return (
    <div className={style_list.list_total}>
      <div className={style_list.choose_list}>
        <button onClick={() => navigate('/Host_listings')}>host list</button>|
        <button onClick={() => navigate('/All_listings')}>all list</button>
      </div>
      <h2>All Listings</h2>
      <div className={style_list.homepage}>
        {alist.map(item => {
          const avg = getAverageRating(item.reviews);
          return (
            <div key={item.id} className={style_list.each_item}>
              <h3>{item.title}</h3>
              <div><b>Property type:</b> {item.metadata.propertyType}</div>
              <div><b>Beds number/Beds Type:</b> {item.metadata.beds} / {item.metadata.type}</div>
              <div><b>Bathrooms number:</b> {item.metadata.bathrooms}</div>
              <div><b>Price(per night):</b> ${item.price}</div>
              {/* <div><b>Address:</b> {item.address.street}, {item.address.city}, {item.address.country}</div> */}
              <div className={style_list.box}>
                {item.thumbnail && (
                  <img src={item.thumbnail} alt={item.title} />
                )}
              </div>
              <div className={style_list.ratingWrap} onMouseEnter={() => sethoverid(item.id)} onMouseLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  sethoverid(null);
                  }
                }}>
                <b>Rating:</b>{" "}
                {item.reviews.length > 0 ? (
                  <>
                    <Rating
                      value={avg}
                      readOnly
                    />
                    <span>
                      {avg.toFixed(1)} / 5
                    </span>
                    {/*2.4.4hover each rating percent*/}
                    {hoverid === item.id &&(
                      (()=>{
                        const ea = geteachRating(item.reviews);
                        const all = ea.reduce((a,b) => a+b, 0) || 1;
                        const pct = ea.map(c => Math.round((c * 100) / all));
                        const rows = [5,4,3,2,1].map(star => {
                          const idx = star - 1;
                          return { star, count: ea[idx], p: pct[idx] };
                        });
                        return (
                          <div className={style_list.each_rating_total}>
                            <div className={style_list.each_rating}>
                              {avg.toFixed(1)} / 5 · {all} review{all > 1 ? 's' : ''}
                            </div>
                            <div className={style_list.rating}>
                              {rows.map(r => (
                                <div key={r.star} className={style_list.rating_each} onClick={() => navigate(`/reviews/${item.id}?star=${r.star}`)}
                                  role="button"
                                  tabIndex={0}>
                                  <div>
                                    {r.star}★
                                  </div>
                                  <div className={style_list.rating_bar}>
                                    <div className={style_list.rating_fill} aria-label={`${r.star} stars ${r.p}%`}/>
                                  </div>
                                  <div>
                                    {Number(r.count/all)*100}%
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </>
                ) : (
                  "No rating yet"
                )}
              </div>
              <div><b>Total reviews:</b> {item.reviews.length}</div>
            </div>
          )
        })}
      </div>
    </div>
  );
}

function getEachRating(reviews) {
  const ea = [0,0,0,0,0];
  if (!Array.isArray(reviews)) return ea;
  for (let i = 0; i < reviews.length; i++) {
    const v = Number(reviews[i].rating ?? reviews[i].score ?? 0);
    if (v >= 1 && v <= 5) ea[v - 1]++;
  }
  return ea;
}

function Reviewcomment(){
  const [alist, setalist] = useState([]);   
  const { id } = useParams();               
  const [search] = useSearchParams();       
  const star = Number(search.get('star') || 0);
  const navigate = useNavigate();
  useEffect(() => {
    (async () => {
      try {
        const d = await axios.get(`http://localhost:5005/listings/${id}`);
        const full = d.data?.listing || d.data || {};
        full.id = id;
        setalist([full]); 
        console.log('detail', full);
      } catch (error) {
        console.log(error);
        alert(error.response?.data?.error || 'Something went wrong');
      }
    })();
  }, [id]);
  const cur = alist.find(x => String(x.id) === String(id));
  const reviews = Array.isArray(cur?.reviews) ? cur.reviews : [];
  const counts = getEachRating(reviews);
  const total = counts.reduce((a,b)=>a+b,0) || 1;
  const pct = counts.map(c => Math.round((c*100)/total));
  const avg = getAverageRating(reviews);
  const filtered = (star>=1 && star<=5)
    ? reviews.filter(rv => Number(rv.rating ?? rv.score ?? 0) === star)
    : reviews;
  return (
    <div className={style_list.comment_page}>
      <button onClick={() => navigate(-1)}>Back</button>
      <div className={style_list.rating_page}>
        <div className={style_list.each_rating}>
          {avg.toFixed(1)} / 5 · {total} review{total>1?'s':''}
        </div>
        <div className={style_list.rating}>
          {[5,4,3,2,1].map(s => {
            const idx = s - 1;
            return (
              <div
                key={s}
                className={style_list.rating_each}
                onClick={() => navigate(`/reviews/${id}?star=${s}`)}
                role="button"
                tabIndex={0}
              >
                <div>{s}★</div>
                <div className={style_list.rating_bar}>
                  <div
                    className={style_list.rating_fill}
                    style={{ width: `${pct[idx]}%` }}
                    aria-label={`${s} stars ${pct[idx]}%`}
                  />
                </div>
                <div>{counts[idx]}</div>
              </div>
            );
          })}
        </div>
      </div>
      <h2>{cur?.title || 'Listing'}</h2>
      <div className={style_list.review_list}>
        {filtered.length === 0 ? (
          <div>No reviews for this rating yet.</div>
        ) : (
          filtered.map((rv, idx) => (
            <div key={idx} className={style_list.review_each}>
              <div><b>Score(0-5):</b> {rv.score ?? rv.rating ?? 0}</div>
              <div><b>Comment:</b> {rv.comment || ''}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export { Hostlist, Alllist, Hcreate, Hedit, Hpub, Hbook, Reviewcomment}