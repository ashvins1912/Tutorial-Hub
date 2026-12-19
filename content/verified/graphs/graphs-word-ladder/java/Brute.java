import java.io.*;
import java.util.*;

public class Brute {
    static boolean oneDiff(String a, String c) {
        if (a.length() != c.length()) return false;
        int d = 0;
        for (int i = 0; i < a.length(); i++) if (a.charAt(i) != c.charAt(i)) d++;
        return d == 1;
    }

    static int solve(String begin, String end, String[] words) {
        List<String> list = Arrays.asList(words);
        if (!list.contains(end)) return 0;
        LinkedHashSet<String> set = new LinkedHashSet<>(list);
        set.add(begin);
        HashMap<String, Integer> dist = new HashMap<>();
        dist.put(begin, 1);
        ArrayDeque<String> q = new ArrayDeque<>();
        q.add(begin);
        while (!q.isEmpty()) {
            String w = q.poll();
            if (w.equals(end)) return dist.get(w);
            for (String x : set) {
                if (!dist.containsKey(x) && oneDiff(w, x)) {
                    dist.put(x, dist.get(w) + 1);
                    q.add(x);
                }
            }
        }
        return 0;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(f[0], f[1], f[2].split("\\|")))).append('\n');
        }
        System.out.print(out);
    }
}
