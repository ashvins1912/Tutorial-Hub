import java.io.*;
import java.util.*;

public class Brute {
    static int solve(String tasks, int n) {
        int[] rem = new int[26];
        int[] last = new int[26];
        Arrays.fill(last, -1000000);
        for (int i = 0; i < tasks.length(); i++) rem[tasks.charAt(i) - 'A']++;
        int total = tasks.length(), done = 0, t = 0;
        while (done < total) {
            t++;
            int best = -1;
            for (int c = 0; c < 26; c++)
                if (rem[c] > 0 && t - last[c] > n && (best == -1 || rem[c] > rem[best])) best = c;
            if (best >= 0) { rem[best]--; last[best] = t; done++; }
        }
        return t;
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
            out.append(String.valueOf(solve(f[0], Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
